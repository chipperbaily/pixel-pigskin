/* ---------- v5.92 (#575 8): CONTROLS ----------
   v5.99 (#608): the settings themselves are SETTINGS > CONTROLS (stp.js); here are HOW TO THROW on a touch screen (SHOW ME), ALL BUTTONS and the keys, for the engine you play. The rows say what gp.js, pad.js,
   p4-loop.js and n3.js (STADIUM: the pack's own controller) do: change them together. */
const CTRP=(()=>{
const P={sub:''};
/* button, before the snap, in the play, in the menus */
const CTRP_PAD={
 get new(){const F=PADS.face(),fun=funOn(),t=b=>(F?'Tap: throw to '+b+'. Hold: a lob':'Throw to '+b);return[['A','Snap',t('A')+'. On a run: juke'+(fun?'. Ball in the air: go up for it':''),'Pick'],['B','Play call',t('B')+(fun?'. On a run: spin':''),'Back'],['X','Make it a run',t('X')+(fun?'. On a run: stiff arm':''),''],['Y','Kick on 4th down',t('Y'),'More about it'],
  ['RB','Tap: turn the camera. Hold it and press a receiver\'s button: change his route',t('RB'),'Next tab'],['LB','Motion. With RB: the back\'s route','','Tab before'],['RT','zoom',(F?'':'Hold as you let go: a lob. ')+'On a run: juke','Next page'],['LT','',F?'':'While you hold a throw: the stick moves its spot','Page before'],
  ['A RECEIVER\'S BUTTON, TWICE','','Quickly: a pump fake',''],
  ['D-PAD','Left, right: swap the play. Up, down: CHECK','','Move'],['LEFT STICK','','Move the QB, steer the runner','Move'],['RIGHT STICK','','Turn the QB\'s eyes: the defense goes where he looks',''],['START','Menu','Menu',''],['KICKS','','You kick: A snaps. Pull the left stick down for power, left and right to aim, then A','']]},
 classic:[['A','Snap','Throw to A','Pick'],['B','','Throw to B','Back'],['X','Run it','Throw to X',''],['Y','CHECK','Throw to Y','More about it'],
  ['RB','Motion','Throw to RB','Next tab'],['LB','','Bullet on or off','Tab before'],['RT','','Juke','Next page'],['LT','','Option: the QB keeps it','Page before'],
  ['D-PAD','Left, right: pick the gap','Up, down: steer','Move'],['LEFT STICK','','Steer','Move'],['VIEW','Play call','',''],['START','Menu','Menu',''],['KICKS','','You kick: hold A for power, the left stick aims, let go','']]};
/* FUN moves can happen now (pk.js: ARCADE, FUN on, FUN MOVES on) */
function funOn(){try{const o=pkoOpts();return !!(o&&o.funMoves===true&&pkoList().some(e=>e.id==='funMoves'&&pkoOn(e,pkoList())))}catch(e){return false}}
const CTRP_KEY={menu:[['Arrows','Move'],['Enter','Pick'],['Escape','Back. In a game: the menu'],['I','More about it']],
 get new(){return[['Space','Snap','pre'],['1 to 5','Change his route','pre'],['C','Play call','pre'],['A','CHECK','pre'],['K, F','Punt, field goal','pre'],['V','Turn the camera','pre'],['M','Motion','pre'],['1 to 5','Throw to him. With Shift: a lob','play'],['Arrows or W A S D','Move the QB, steer the runner','play'],['Mouse','Click his tag to throw, drag to aim a lob','play'],['Space','On a run: juke','play'],['Kicks','Space, Down arrow, Left and Right, Space','play'],...(funOn()?[['Q, E','On a run: spin, stiff arm','play'],['Space or J','Ball in the air: go up for it','play']]:[])]},
 classic:[['P','Snap','pre'],['R','Run it','pre'],['C','Play call','pre'],['A','CHECK','pre'],['K, F','Punt, field goal','pre'],['Left, right','Pick the gap on a run','pre'],['M','Motion, or sound off and on','pre'],['1 to 5','Quick throw','play'],['Up, down or W, S','Steer','play'],['Space or Shift','Juke','play'],['B','Bullet on or off','play']]};
const two=()=>{try{return n3CanOffer()}catch(x){return false}},c=x=>x?hmEsc(x):'';
/* v5.93 (#604): one card for each way to throw (pictures: the approved artboards). A line shows only when the play pack this phone uses can do it (thr.js THR.has) */
const li=L=>`<ul class="ctl">${L.filter(Boolean).map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ul>`;
const card=(n,on,btn,body)=>`<section class="ctk${on?' on':''}"><div class="cth"><h2>${n}</h2>${btn}</div>${body}</section>`;
const B=(x,y,t,k,r)=>`<circle cx="${x}" cy="${y}" r="${r||15}" class="k${k}"/><text x="${x}" y="${y+5}" text-anchor="middle">${t}</text>`,man=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" class="m"/>`;
const PIC_PULL=THR.pic(374,76,'Pull back from the quarterback: the ball goes the other way',`<path d="M262 48L330 60" class="a"/><circle cx="330" cy="60" r="11" class="h"/><path d="M250 44Q160 -10 76 30" class="d"/><ellipse cx="70" cy="32" rx="20" ry="9" class="g"/>${man(256,48)}<circle cx="84" cy="56" r="7" class="kX"/>`,'ctp');
const PIC_BTN=THR.pic(374,76,'Each button throws to the man with the same letter',`${man(64,54)}${B(64,28,'X','X')}${man(140,54)}${B(140,28,'A','A')}<path d="M176 38H214" class="a"/><path d="M168 38L180 31V45Z" class="f"/>${B(246,38,'X','X')}${B(286,38,'Y','Y')}${B(326,38,'A','A')}<circle cx="246" cy="38" r="21" class="h"/>`,'ctp');
function touchHtml(){const st=two(),n56=THR.has(56),v=st?n3Pass():'PULL',pk=(k,n)=>st&&n3Touch()?THR.pickB(v===k,`data-thr="p:${k}"`,n):'',bul=!st||n56,au=n3PassSet()==='AUTO',W={PICK:'Deep throws are lobs.'+(n3Touch()?' Pick another way below.':''),HOLD:'Hold the button, then let go.',SLIDE:'Slide up off the button.',HBUL:'A tap is a normal throw. Hold for a bullet.'};
 const pull=card('PULL',v==='PULL'&&(!st||n3Touch()),pk('PULL','PULL'),PIC_PULL+li([['Throw','Pull back, let go. The ball goes the other way.'],PAM.on()&&(!st||PAM.n3())?['Ring','Round your man: he gets the ball. Nobody near: where it lands.']:['Ring','Where it lands. Pull farther to throw farther.'],bul&&['BULLET','Pull. Tap with your other thumb for a bullet. Let go.'],['Move','Other thumb: drag to move'+(!st||THR.juke()?', flick to juke.':'.')],['Cancel','Let go near where you started.']]));
 return`<div class="ctg${st?' ct2':''}">${pull}${st?card('BUTTONS',v==='BUTTONS'&&n3Touch(),pk('BUTTONS','BUTTONS'),PIC_BTN+li([['Throw','Tap the button with your man\'s letter.'],['Lob',W[THR.way()]],['Move','Left thumb: drag to move the QB.']])+(n56&&n3Touch()?`<button type="button" class="btn alt ctw1" data-ctrp="way">BULLET OR LOB: ${THR.wayN()[1]} &rsaquo;</button>`:'')):''}</div>
<div class="ctf"><p>On a run: drag to steer, tap JUKE to dodge. You can always tap a receiver to throw to him.${st?' '+N3.old+' uses PULL.':''}</p>${st&&n3Touch()?`<button type="button" class="btn ${au?'sel':'alt'}" data-thr="p:AUTO" aria-pressed="${au}">${au?'PICKED BY CAMERA':'PICK BY CAMERA'}</button>`:''}</div>`}
/* ----- ALL BUTTONS (a page of SETTINGS > CONTROLS): tap a line and its buttons light up ----- */
const eng=()=>n3SetOn()?'new':'classic',TABS=[['pre','BEFORE THE SNAP'],['play','IN THE PLAY'],['menu','MENUS']];
/* the controller: o.on = the one meant (yellow), o.lit = the ones this list has (a yellow line) */
function pic(o){const c=k=>`class="${o.on&&o.on.has(k)?'on':o.lit&&o.lit.has(k)?'lit':''}"`,T=(x,y,t,s,k)=>`<text x="${x}" y="${y}" font-size="${s||16}" text-anchor="middle"${k&&o.on&&o.on.has(k)?' class="on"':''}>${t}</text>`,sh=(x,y,w,k)=>`<rect x="${x}" y="${y}" width="${w}" height="26" rx="9" ${c(k)}/>${T(x+w/2,y+18.500,k,15,k)}`,b=(x,y,k)=>`<circle cx="${x}" cy="${y}" r="16" ${c(k)}/>${T(x,y+5.500,k,16,k)}`;
 return`<svg class="padp" viewBox="0 0 380 250" role="img" aria-label="A controller"><path class="bd" d="M95 72H285C338 72 352 130 366 196C374 238 340 262 314 226L286 194H94L66 226C40 262 6 238 14 196C28 130 42 72 95 72Z"/>${sh(66,10,52,'LT')}${sh(264,10,52,'RT')}${sh(54,40,76,'LB')}${sh(252,40,76,'RB')}
 <circle cx="90" cy="120" r="26" ${c('LS')}/><circle cx="90" cy="120" r="15" class="st"/><circle cx="234" cy="164" r="26" ${c('RS')}/><circle cx="234" cy="164" r="15" class="st"/><path d="M130 138h18v19h19v18h-19v19h-18v-19h-19v-18h19z" ${c('DP')}/>${T(166,96,'VIEW',11)}<rect x="152" y="101" width="28" height="16" rx="7" ${c('VIEW')}/>${T(214,96,'START',11)}<rect x="200" y="101" width="28" height="16" rx="7" ${c('START')}/>
 ${b(264,118,'X')}${b(296,87,'Y')}${b(328,118,'B')}${b(296,149,'A')}</svg>`}
const KEY={KICKS:['A','LS'],'D-PAD':['DP'],'LEFT STICK':['LS'],'RIGHT STICK':['RS'],'A RECEIVER\'S BUTTON, TWICE':['A','B','X','Y','RB']},keys=k=>KEY[k]||[k];
const lines=t=>CTRP_PAD[eng()].map(r=>[r[0],r[1+TABS.findIndex(x=>x[0]===t)]]).filter(r=>r[1]).map(r=>[r[0],r[1]==='zoom'?(N3.pack>=49?'Hold: zoom out':''):r[1]]).filter(r=>r[1]);
const tabs=(at,on,cls)=>TABS.map(([k,n])=>`<button type="button"${cls?` class="${cls}${k===on?' on':''}"`:` class="${k===on?'on':''}"`} data-stk="${k}" aria-pressed="${k===on}">${n}</button>`).join('');
function all(out){const D=STP.D,L=lines(D.key),i=D.ln<0?0:Math.min(D.ln,L.length-1),lit=new Set(L.flatMap(r=>keys(r[0])));
 return`<header class="sgh"><button type="button" class="kbk" data-stp="s:">${STP.AR(-1)}BACK</button><h1>ALL BUTTONS</h1><span class="ksp"></span><nav class="ktabs" aria-label="When">${tabs('',D.key)}</nav>${out}</header><div class="sgab"><div>${pic({on:new Set(keys(L[i][0])),lit})}</div><div class="sgal">${L.map((r,j)=>`<button type="button" class="${j===i?'on':''}" data-stl="${j}" aria-pressed="${j===i}"><b>${r[0]==="A RECEIVER'S BUTTON, TWICE"?'TWICE':r[0]}</b><span>${r[0]==="A RECEIVER'S BUTTON, TWICE"?'A receiver\'s button, quickly: a pump fake':c(r[1])}</span></button>`).join('')}</div></div>`}
/* the keys, on SETTINGS > CONTROLS > KEYBOARD */
const keysHtml=k=>`<div class="sgw sgkb"><div class="sgkt">${tabs('',k)}</div><dl>${CTRP_KEY[k==='menu'?'menu':eng()].filter(r=>k==='menu'||r[2]===k).map(r=>`<div><dt>${r[0]}</dt><dd>${c(r[1])}</dd></div>`).join('')}</dl></div>`;
function ctrpHtml(){if(P.sub==='way')return`<div class="hph cthd"><button type="button" class="btn alt" data-ctrp="back">BACK</button><h1 class="mh">BULLET OR LOB</h1><span class="ctn">For the pass buttons on a phone</span></div><div class="ctrpb">${THR.wayHtml()}</div>`;
 return`<div class="hph cthd"><h1 class="mh">HOW TO THROW</h1><button type="button" class="btn alt" data-ctrp="close">CLOSE</button></div><div class="ctrpb">${touchHtml()}</div>`}
/* draw again; the button that was pressed keeps the focus (or the first one that fits sel) */
function ctrpRedraw(sel,top){const s=$('ctrp');if(!s||!scrOvOn('ctrp'))return;const y=top?0:s.scrollTop;s.innerHTML=ctrpHtml();s.scrollTop=y;const f=sel&&s.querySelector(sel);if(f)f.focus({preventScroll:true})}
function ctrpOpen(){P.sub='';const e=scrOvMake('ctrp');e.innerHTML=ctrpHtml();scrOvShow('ctrp');ctlApply()}
function ctrpClose(){scrOvHide('ctrp',true);ctlApply()}
/* BACK from a page under CONTROLS (or out, when SETTINGS opened that page itself) */
function ctrpBack(){if(!P.sub){ctrpClose();return}P.sub='';ctrpRedraw('[data-ctrp=way]',true)}
/* the button on HOW TO PLAY: SETTINGS > CONTROLS */
const ctrpBtn=x=>`<button type="button" class="${x}" data-ctrp="set">CONTROLS</button>`;
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-ctrp]');if(!b)return;const a=b.dataset.ctrp;if(a==='open')ctrpOpen();else if(a==='set'){try{hpClose()}catch(x){quiet('ctrp:click',x)}if(!G)UI.hm=HS.home=true;STP.open('ctl')}else if(a==='close')ctrpClose();else if(a==='back')ctrpBack();
 else if(a==='way'){P.sub=a;ctrpRedraw('[data-ctrp=back]',true)}}catch(x){quiet('ctrp:click',x)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&scrOvOn('ctrp')){e.preventDefault();e.stopImmediatePropagation();ctrpBack()}},true);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{ctrpOpen,ctrpClose,CTRP_PAD,CTRP_KEY})}catch(e){quiet('ctrp:start',e)}});
return{redraw:ctrpRedraw,btn:ctrpBtn,open:ctrpOpen,close:ctrpClose,back:ctrpBack,all,pic,keys:keysHtml}})();
