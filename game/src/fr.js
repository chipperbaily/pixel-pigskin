/* ---------- v5.86 (#515) FOR FRIENDS: two small cards, each once. One name for the whole file: FRN (own-names.js, #527).
   1 HOME SCREEN: after the first win in a browser tab of the site (never in the installed app), the final screen says how to put the game on the Home Screen. LATER closes it; HOME's one-line hint stays as it was.
   2 KEEP YOUR TEAM: a league that is only on this device, from its third week on, asks once more on the league's page: sign in, or copy a backup code. It never blocks PLAY GAME. ---------- */
const FRN=(()=>{
 const K='pixelPigskin.instwin',K3='pixelPigskin.keep3',tab=()=>(PWA_ON||!!window.__INST)&&!pwaStandalone();
 const step=(n,t)=>`<li><b>${n}</b><span>${t}</span></li>`;
 function card(){const ios=pwaIOS();return`<div class="frn" role="region" aria-label="${pwaPC()?'Install the game on this computer':'Put the game on your Home Screen'}"><b class="frnh">Nice win! Keep the game one ${pwaPC()?'click':'tap'} away</b>${pwaEv?'<span class="sm">Full screen, and it works offline.</span>':`<ol>${pwaPC()?step(1,'In Chrome or Edge, click the install icon at the right end of the address bar')+step(2,'Click Install. Open it from your desktop or Start menu'):ios?step(1,'Tap Share in your browser')+step(2,'Tap Add to Home Screen'):step(1,"Open your browser's menu")+step(2,'Tap Add to Home screen, or Install app')}</ol>`}<div class="row">${pwaEv?'<button type="button" class="btn alt" data-frn="go">INSTALL</button>':''}<button type="button" class="btn alt" data-frn="no">${pwaEv?'LATER':'OK'}</button></div></div>`}
 function win(){try{const p=$('post');if(!p||p.querySelector('.frn')||!G||!(G.me>G.op)||G.trn||G.online||!tab()||lsGet(K)||!instOn())return;if(!lsSet(K,'1'))return;const r=p.querySelector('.row');if(r)r.insertAdjacentHTML('afterend',card())}catch(e){quiet('fr:win',e)}}
 /* the league page: bk.js bkNag asks after the first game; this is the one more time, whatever was answered before */
 function keep(){try{const h=$('hub');if(!h||!S||!S.id||S.sbx||S.phase!=='reg'||$('bknag')||bkSafe(S.id))return;if((S.w|0)+(S.l|0)+(S.t|0)<2)return;let m={};try{m=JSON.parse(lsGet(K3)||'{}')||{}}catch(e){/*fine: storage*/}if(m[S.id])return;m[S.id]=1;if(!lsSet(K3,JSON.stringify(m)))return;
  const risk=tab()&&pwaIOS()?' An iPhone can clear a browser tab\'s saves after about a week unused.':'',sign=acOk()&&!acEmail();
  (h.querySelector('.nx')||h).insertAdjacentHTML('beforeend',`<div class="row bkask" id="bknag"><span class="bkq">Your season is only on this device.${risk}</span>${sign?'<button type="button" class="btn xs" data-ac="in">SIGN IN</button>':''}<button type="button" class="btn xs${sign?' alt':''}" data-bk="hubfile">SAVE TO A FILE</button><button type="button" class="btn xs alt" data-bk="nodis">NOT NOW</button></div>`)}catch(e){quiet('fr:keep',e)}}
 {const h0=hlPost;hlPost=function(){const r=h0.apply(this,arguments);win();return r}}
 {const b0=bkNag;bkNag=function(){const r=b0.apply(this,arguments);keep();return r}}
 document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-frn]');if(!b)return;if(b.dataset.frn==='go')instClick('go');const c=document.querySelector('.frn');if(c)c.remove()}catch(x){quiet('fr:on click',x)}});
 return{win,keep}})();
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{FRN})}catch(e){quiet('fr:start',e)}})}catch(e){quiet('fr:start',e)}
