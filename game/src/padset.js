/* ---------- v5.93 (#596): THE CONTROLLER'S SETTINGS AND SETUP ----------
   The controller itself is padhub.js (PPPAD, the PC engine's file): which one is in use, and its buttons where a standard one has them; gp.js gpPad() reads it, the pack too.
   Here: HOLD A THROW BUTTON (#602: NOTHING = the pack's scheme 3, LOB = its scheme 1 with lobBy HOLD; POWER = scheme 3 with holdPower, pack 55) and STICK SENSITIVITY (stored as the dead zone: HIGH = SMALL, LOW = LARGE), tiles of SETTINGS > CONTROLS > CONTROLLER;
   and from there CHANGE BUTTONS (one press at a time, on by itself) and USE ANOTHER ONE. The setup never opens by itself. Only a controller the game can't read gets one question, once, on a menu page and never in a game. */
const PADS=(()=>{
const HUB=window.PPPAD,D={v:'',r:0,k:''},DZ={SMALL:[.08,.15],MEDIUM:[.15,.25],LARGE:[.3,.4]};   /* on STADIUM's field; in the menus and in PIXEL */
const get=(id,d)=>{try{return setGet(id)||d}catch(e){return d}};
const has=()=>{try{return !!gpPad()}catch(e){return false}},hold=()=>get('n3throw','NOTHING'),face=()=>hold()==='LOB';
const dz=i=>(DZ[get('n3dead','MEDIUM')]||DZ.MEDIUM)[i|0];
/* a pad for the kicks: a stick that rests a little off its middle reads as its middle */
const calm=p=>p?Object.assign({},p,{axes:[...p.axes].map(v=>Math.abs(v||0)<dz()?0:v)}):null;
const row=()=>stRow('n3thw','HOLD A THROW BUTTON',styBtns('data-n3th',hold(),[['NOTHING','NOTHING'],['LOB','LOB'],...(THR.has(55)?[['POWER','POWER']]:[])]),'With a controller in a GRIDIRON game: what holding a receiver\'s button does. NOTHING: he throws a bullet when you let go; hold RT for a lob, LT to move the spot with the stick. LOB: tap for a bullet, hold for a lob.'+(THR.has(55)?' POWER: the longer you hold, the harder it flies.':''));
const dead=()=>stRow('n3dzw','STICK SENSITIVITY',styBtns('data-n3dz',get('n3dead','MEDIUM'),[['LARGE','LOW'],['MEDIUM','MEDIUM'],['SMALL','HIGH']]),'How soon a controller\'s stick counts. Pick LOW if your man walks by himself.');
/* ----- the setup panel ----- */
const box=(h,b,btns)=>`<div class="hph"><h1 class="mh">${h}</h1></div><div class="padb">${b}<div class="row">${btns.map((x,i)=>`<button type="button" class="btn${x[2]?'':' alt'}" data-pads="${x[0]}">${x[1]}</button>`).join('')}</div></div>`;
/* what each button does, for CHANGE BUTTONS */
const DOES=()=>THR.has(76)&&N3.wgl!==false&&n3SetOn()?{...DOES0,X:'CHECK: another play.',Y:'FORMATION: the same play, lined up another way. Hold: flip it.',LB:'Sends a man in motion. The tab before, in the menus.',RB:'Hold it for a new route. The next tab, in the menus.',VIEW:'The small button on the left: turns the camera.',UP:'The arrows at the left: the defense, in PRACTICE.',DOWN:'The arrows at the left: the defense, in PRACTICE.',LEFT:'The play, in PRACTICE.',RIGHT:'The play, in PRACTICE.'}:DOES0,DOES0={A:'Snaps the ball. Picks in the menus.',B:'Opens the play call. Back in the menus.',X:'Makes it a run.',Y:'Kicks on 4th down.',LB:'The tab before, in the menus.',RB:'Turns the camera. The next tab, in the menus.',LT:'Moves the spot while you hold a throw.',RT:'A lob. On a run: a juke.',VIEW:'The small button on the left.',MENU:'Opens the menu.',UP:'The arrows at the left: CHECK.',DOWN:'The arrows at the left: CHECK.',LEFT:'Swaps the play.',RIGHT:'Swaps the play.',LX:'Push the left stick to the right.',LY:'Push the left stick down.',RX:'Push the right stick to the right.',RY:'Push the right stick down.'};
const ON={UP:'DP',DOWN:'DP',LEFT:'DP',RIGHT:'DP',LX:'LS',LY:'LS',RX:'RS',RY:'RS',MENU:'START'},NM={UP:'D-PAD UP',DOWN:'D-PAD DOWN',LEFT:'D-PAD LEFT',RIGHT:'D-PAD RIGHT',MENU:'START',LX:'LEFT STICK',LY:'LEFT STICK',RX:'RIGHT STICK',RY:'RIGHT STICK'};
function change(s){const k=s.key,used=/^USED/.test(s.msg);return`<div class="sgs sgfull"><header class="sgh"><button type="button" class="kbk" data-pads="cancel">${STP.AR(-1)}BACK</button><h1>CHANGE BUTTONS</h1><span class="ksp"></span><span class="sgpn">${hmEsc(s.name)}</span></header><div class="sgab"><div>${CTRP.pic({on:new Set([ON[k]||k])})}</div><div class="sgcb"><div class="sgcp"><b>On your controller, press</b><strong role="status">${NM[k]||k}</strong><p>${DOES()[k]||''}</p><span class="sgcd" aria-hidden="true">${Array.from({length:s.total},(_,i)=>`<i class="${i<=s.i?'y':''}"></i>`).join('')}</span></div>
 <div class="sgcr"><button type="button" class="kbt y" data-pads="skip">KEEP THIS ONE</button><button type="button" class="kbt" data-pads="reset">BACK TO NORMAL</button></div><p class="sgl" role="status">${used?'That button has a job already ('+hmEsc(s.msg.slice(5))+'). Press another one.':s.wait?'Let go...':'It goes to the next one by itself.'}</p></div></div></div>`}
function padHtml(s){const L=HUB.list();
 if(D.v==='offer')return box('NEW CONTROLLER',`<p>The game can't read this controller's buttons yet. Set it up now? It takes a minute.</p>`,[['buttons','SET IT UP',1],['no','NOT NOW']]);
 if(D.v==='which')return box('WHICH CONTROLLER?',`<p class="padq">PRESS ANY BUTTON ON THE CONTROLLER YOU WANT</p><p class="sm">${L.map(x=>hmEsc(x.name)).join(' &middot; ')}</p>`,[['cancel','CANCEL']]);
 return change(s||{key:'A',i:0,total:14,name:'',msg:''})}
function draw(s){const e=scrOvMake('padw'),h=padHtml(s);if(D.k===h)return;D.k=h;const f=e.contains(document.activeElement)&&document.activeElement.dataset.pads;e.innerHTML=h;const n=(f&&e.querySelector(`[data-pads="${f}"]`))||e.querySelector('.btn:not(.alt)');if(n)try{n.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function put(v){D.v=v;D.k='';scrOvShow('padw');draw(v==='buttons'?HUB.setup.state():null);ctlApply();if(!D.r)D.r=requestAnimationFrame(tick)}
/* the setup is over: back to SETTINGS, whose bottom line says how it went */
function over(t){close();if(t)STP.say('',t)}
function tick(){D.r=0;if(!scrOvOn('padw'))return;try{if(D.v==='which'||D.v==='buttons'){const s=HUB.setup.state();if(!s||s.done){over(!s?'':s.msg==='GONE'?'It was unplugged: nothing changed.':s.ok?(s.kind==='which'?s.name+' is in use.':'Saved on this device.'):'');return}draw(s)}else draw()}catch(e){quiet('padset:tick',e)}D.r=requestAnimationFrame(tick)}
function start(kind){if(HUB.setup[kind]())put(kind);else over('No controller. Switch it on, then press a button.')}
function close(){try{HUB.setup.cancel()}catch(e){quiet('padset:close',e)}D.v='';D.k='';scrOvHide('padw',true);ctlApply();try{STP.sync()}catch(e){quiet('padset:close',e)}}
const back=()=>{if(D.v==='offer')HUB.offered();close()};
document.addEventListener('click',e=>{try{const c=e.target.closest;if(!c)return;const t=e.target.closest('[data-n3th]'),z=e.target.closest('[data-n3dz]'),b=e.target.closest('[data-pads]');
 if(t||z){if(t)setSet('n3throw',t.dataset.n3th);else setSet('n3dead',z.dataset.n3dz);return}
 if(!b)return;const a=b.dataset.pads;if(a==='cancel')back();else if(a==='no'){HUB.offered();close()}else if(a==='skip')HUB.setup.skip();
 else if(a==='reset'){close();HUB.reset();STP.say('','Back to the usual buttons.')}else{if(D.v==='offer')HUB.offered();start(a)}}catch(x){quiet('padset:click',x)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&scrOvOn('padw')){e.preventDefault();e.stopImmediatePropagation();back()}},true);
/* the one question for a controller the game can't read: on a menu page, never over another panel, never in a game */
setInterval(()=>{try{if(G||D.v||document.querySelector('#n3ld:not([hidden])')||UI.scr!=='menu'||scrOpenOv().length||!HUB.offer())return;put('offer')}catch(e){quiet('padset:offer',e)}},1500);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PADS})}catch(e){quiet('padset:start',e)}});
return{has,hold,face,power:()=>hold()==='POWER'&&THR.has(55),dz,calm,row,dead,close,back,many:()=>{try{return HUB.list().length>1}catch(e){return false}},view:()=>D.v}})();
