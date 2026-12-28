/* ---------- v6.03 (#627, 97) ONE BOX FOR A QUESTION ----------
   By Art's approved pictures: a white line round a dark blue box, the question in yellow, one plain line, big buttons side by side. Yellow = the main choice, blue = the other one, red = it can't be undone.
   A tap beside it, Escape and a controller's B = the safe choice, which is the first button unless o.safe names another. A new question of the game goes here. One name: QBOX.
     QBOX.ask({t: 'Forfeit?', p: 'It counts as a loss by 20.', b: [['KEEP PLAYING', fn], ['YES, FORFEIT', fn, 'red']], safe: 0})      QBOX.shut()  close it without an answer      QBOX.back()  the safe choice, true when a box was open ---------- */
const QBOX=(()=>{let O=null,op=null;
const on=()=>scrOvOn('qbox');
function askBox(o){O=o;op=document.activeElement;const e=scrOvMake('qbox');e.innerHTML=`<div class="qbx" role="alertdialog" aria-modal="true" aria-label="${hmEsc(o.t)}"><h2>${hmEsc(o.t)}</h2>${o.p?`<p>${hmEsc(o.p)}</p>`:''}<div>${o.b.map((b,i)=>`<button type="button" class="${b[2]||(i?'':'y')}" data-qbx="${i}">${hmEsc(b[0])}</button>`).join('')}</div></div>`;
 scrOvShow('qbox');const b=e.querySelector('button');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function shut(){O=null;scrOvHide('qbox',true);if(op&&document.contains(op))try{op.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function pick(i){const b=O&&O.b[i];shut();if(b&&b[1])b[1]()}
const back=()=>on()?(pick(O&&O.safe||0),true):false;
document.addEventListener('click',e=>{try{if(!on()||!e.target.closest)return;const b=e.target.closest('[data-qbx]');if(b)pick(+b.dataset.qbx);else if(e.target.id==='qbox')back()}catch(x){quiet('qbox:click',x)}});
addEventListener('keydown',e=>{try{if(e.key==='Escape'&&on()){e.preventDefault();e.stopImmediatePropagation();back()}}catch(x){quiet('qbox:keydown',x)}},true);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{QBOX})}catch(e){quiet('qbox:start',e)}});
return{ask:askBox,shut,back,on}})();
