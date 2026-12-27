/* ---------- v5.93 (#596): THE CONTROLLER'S SETTINGS AND SETUP ----------
   The controller itself is padhub.js (PPPAD, the PC engine's file): which one is in use, and its buttons where a standard one has them; gp.js gpPad() reads it, the pack too.
   Here: HOLD A THROW BUTTON (#602: NOTHING = the pack's scheme 3, LOB = its scheme 1 with lobBy HOLD; POWER waits for the PC engine) and STICK DEAD ZONE in SETTINGS > PLAY, shown only while a controller is there; and SET UP CONTROLLER on the CONTROLS page.
   The setup never opens by itself. Only a controller the game can't read gets one question, once, on a menu page and never in a game. */
const PADS=(()=>{
const HUB=window.PPPAD,D={v:'',r:0,k:'',done:''},DZ={SMALL:[.08,.15],MEDIUM:[.15,.25],LARGE:[.3,.4]};   /* on STADIUM's field; in the menus and in PIXEL */
const get=(id,d)=>{try{return setGet(id)||d}catch(e){return d}};
const has=()=>{try{return !!gpPad()}catch(e){return false}},hold=()=>get('n3throw','NOTHING'),face=()=>hold()==='LOB';
const dz=i=>(DZ[get('n3dead','MEDIUM')]||DZ.MEDIUM)[i|0];
/* a pad for the kicks: a stick that rests a little off its middle reads as its middle */
const calm=p=>p?Object.assign({},p,{axes:[...p.axes].map(v=>Math.abs(v||0)<dz()?0:v)}):null;
const row=()=>stRow('n3thw','HOLD A THROW BUTTON',styBtns('data-n3th',hold(),[['NOTHING','NOTHING'],['LOB','LOB']]),'With a controller in a STADIUM game: what holding a receiver\'s button does. NOTHING: he throws a bullet when you let go; hold RT for a lob, LT to move the spot with the stick. LOB: tap for a bullet, hold for a lob.');
const dead=()=>stRow('n3dzw','STICK DEAD ZONE',styBtns('data-n3dz',get('n3dead','MEDIUM'),[['SMALL','SMALL'],['MEDIUM','MEDIUM'],['LARGE','LARGE']]),'How far a controller\'s stick moves before it counts. Pick LARGE if your man walks by himself.');
/* ----- the setup panel ----- */
const box=(h,b,btns)=>`<div class="hph"><h1 class="mh">${h}</h1></div><div class="padb">${b}<div class="row">${btns.map((x,i)=>`<button type="button" class="btn${x[2]?'':' alt'}" data-pads="${x[0]}">${x[1]}</button>`).join('')}</div></div>`;
function padHtml(s){const L=HUB.list(),a=L.find(x=>x.active);
 if(D.v==='offer')return box('NEW CONTROLLER',`<p>The game can't read this controller's buttons yet. Set it up now? It takes a minute.</p>`,[['buttons','SET IT UP',1],['no','NOT NOW']]);
 if(D.v==='which')return box('WHICH CONTROLLER?',`<p class="padq">PRESS ANY BUTTON ON THE CONTROLLER YOU WANT</p><p class="sm">${L.map(x=>hmEsc(x.name)).join(' &middot; ')}</p>`,[['cancel','CANCEL']]);
 if(D.v==='buttons'&&s)return box('SET UP BUTTONS',`<p class="sm">${hmEsc(s.name)} &middot; ${Math.min(s.i+1,s.total)} of ${s.total}</p><p class="padq" role="status">${s.wait&&!s.msg?'Let go...':'PRESS '+hmEsc(s.label)}</p><p class="sm">${/^USED/.test(s.msg)?'That button has a job already ('+hmEsc(s.msg.slice(5))+'). Press another one.':'&nbsp;'}</p>`,[['skip','SKIP THIS ONE'],['cancel','CANCEL']]);
 if(!a)return box('SET UP CONTROLLER','<p>No controller. Plug it in or switch it on, then press a button.</p>',[['close','CLOSE',1]]);
 return box('SET UP CONTROLLER',`<p class="padq">${hmEsc(a.name)}: ${a.known?'READY':'NOT SET UP YET'}</p>${D.done?`<p class="sm">${D.done}</p>`:''}`,[['close','DONE',1],['buttons',a.known?'CHANGE BUTTONS':'SET UP ITS BUTTONS'],...(L.length>1?[['which','USE ANOTHER ONE']]:[]),...(L.some(x=>x.custom||x.picked)?[['reset','RESET']]:[])])}
function draw(s){const e=scrOvMake('padw'),h=padHtml(s);if(D.k===h)return;D.k=h;const f=e.contains(document.activeElement)&&document.activeElement.dataset.pads;e.innerHTML=h;const n=(f&&e.querySelector(`[data-pads="${f}"]`))||e.querySelector('.btn:not(.alt)');if(n)try{n.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function put(v){D.v=v;D.k='';scrOvShow('padw');draw(v==='buttons'?HUB.setup.state():null);ctlApply();if(!D.r)D.r=requestAnimationFrame(tick)}
function tick(){D.r=0;if(!scrOvOn('padw'))return;try{if(D.v==='which'||D.v==='buttons'){const s=HUB.setup.state();if(!s)D.v='ready';else if(s.done){D.done=s.msg==='GONE'?'It was unplugged: nothing changed.':s.ok&&s.kind==='buttons'?'Saved on this device.':'';D.v='ready'}draw(s)}else draw()}catch(e){quiet('padset:tick',e)}D.r=requestAnimationFrame(tick)}
function start(kind){D.done='';if(HUB.setup[kind]())put(kind);else put('ready')}
function open(){D.done='';const L=HUB.list();if(L.length>1&&!L.some(x=>x.picked))start('which');else put('ready')}
function close(){try{HUB.setup.cancel()}catch(e){quiet('padset:close',e)}D.v='';D.k='';scrOvHide('padw',true);ctlApply();try{CTRP.redraw()}catch(e){quiet('padset:close',e)}}
const back=()=>{if(D.v==='which'||D.v==='buttons'){HUB.setup.cancel();if(!scrOvOn('ctrp')){close();return}put('ready')}else{if(D.v==='offer')HUB.offered();close()}};
document.addEventListener('click',e=>{try{const c=e.target.closest;if(!c)return;const t=e.target.closest('[data-n3th]'),z=e.target.closest('[data-n3dz]'),b=e.target.closest('[data-pads]');
 if(t||z){if(t)setSet('n3throw',t.dataset.n3th);else setSet('n3dead',z.dataset.n3dz);try{styRedraw()}catch(x){quiet('padset:click',x)}try{if(GPZ.on)pzSetDraw()}catch(x){quiet('padset:click',x)}return}
 if(!b)return;const a=b.dataset.pads;if(a==='open')open();else if(a==='close')close();else if(a==='cancel')back();else if(a==='no'){HUB.offered();close()}else if(a==='skip')HUB.setup.skip();
 else if(a==='reset'){HUB.reset();D.done='Back to the usual buttons.';draw()}else{if(D.v==='offer')HUB.offered();start(a)}}catch(x){quiet('padset:click',x)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&scrOvOn('padw')){e.preventDefault();e.stopImmediatePropagation();back()}},true);
/* the one question for a controller the game can't read: on a menu page, never over another panel, never in a game */
setInterval(()=>{try{if(G||D.v||UI.scr!=='menu'||scrOpenOv().length||!HUB.offer())return;put('offer')}catch(e){quiet('padset:offer',e)}},1500);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PADS})}catch(e){quiet('padset:start',e)}});
return{has,face,dz,calm,row,dead,open,close,back,btn:()=>has()?'<button type="button" class="btn alt" data-pads="open">SET UP CONTROLLER</button>':'',view:()=>D.v}})();
