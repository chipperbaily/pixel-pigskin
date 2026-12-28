/* ---------- v6.01 (#608 26) THE TUTORIAL'S END ----------
   By Art's approved picture (ready\clean-7): YOU GOT IT!, MY TEAM's player cheers, ten color pairs dress him at once, NAME, HELMET AND MORE opens MY TEAM, DONE is HOME. Nothing has to be picked: DONE without a tap
   saves nothing. Only the first time and only when MY TEAM was never saved; a REPLAY and everybody else keep tu.js's small box. One name: TUE.
     TUE.wants()  show it now?     TUE.open()  leaves the tutorial's game and shows it ---------- */
const TUE=(()=>{
const SETS=[['Maroon and gold','#7a1522','#ffc324'],['Blue and white','#123a8c','#f4f4f8'],['Black and orange','#17191f','#ff7a1a'],['Green and yellow','#17633a','#ffd84a'],['Purple and white','#5c2a91','#f4f4f8'],['Red and black','#c8202f','#17191f'],['Teal and white','#108084','#f4f4f8'],['Navy and coral','#0f1f4b','#ff5a36'],['Sky and yellow','#2f86d8','#ffe04a'],['Gray and mint','#4a4f5a','#7df0c0']];
const wants=()=>TUT.from==='home'&&!rtGet().set;
const man=()=>{const t=MTE.look('rk');return`${MTE.stand(t.c)}<div class="stm">${MTE.man(t,'w',300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}<b>${hmEsc(t.n)}</b></div>`};
function tueDraw(){const t=rtGet(),e=scrOvMake('tue');e.innerHTML=`<div class="sts"><div id="tuem">${man()}</div><div class="str"><h1>YOU GOT IT!</h1><section><header><b>Want your own colors?</b><small>Change them any time</small></header>
 <div class="tueg">${SETS.map((s,i)=>`<button type="button" class="${t.c===s[1]&&t.d===s[2]?'on':''}" style="background:linear-gradient(115deg,${s[1]} 50%,${s[2]} 51%)" data-tue="${i}" aria-pressed="${t.c===s[1]&&t.d===s[2]}" aria-label="${s[0]}"></button>`).join('')}</div>
 <button type="button" class="stb" data-tue="more">NAME, HELMET AND MORE</button></section><button type="button" class="stgo" data-tue="done">DONE</button></div></div>`;return e}
function tueOpen(){try{if(S&&S.sbx)xhLeave()}catch(e){quiet('tue:open',e)}try{ttlHide()}catch(e){quiet('tue:open',e)}const e=tueDraw();scrOvShow('tue');const b=e.querySelector('[data-tue=done]');if(b)b.focus({preventScroll:true})}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-tue]');if(!b)return;const a=b.dataset.tue;if(a==='done'){scrOvHide('tue',true);openHome()}else if(a==='more'){scrOvHide('tue',true);MTE.open('home')}
 else{const s=SETS[+a];MTE.dress(s[1],s[2]);$('tuem').innerHTML=man();document.querySelectorAll('.tueg button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))})}}catch(x){quiet('tue:click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{TUE})}catch(e){quiet('tue:start',e)}});
return{wants,open:tueOpen}})();
