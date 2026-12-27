/* ----- v3.75 BETA: the first-start offer (screen only; the copy itself is LSB.copy in head.html). Once per beta: COPY copies the regular game's leagues and settings into beta
   (the regular game keeps its own) and reloads; START FRESH just goes on. The answer is kept in beta's own key pixelPigskin.betaAsk (= pixelPigskinBeta.betaAsk). ----- */
const BT_ASK='pixelPigskin.betaAsk';
function btNeedAsk(){try{return IS_BETA&&!lsGet(BT_ASK)&&LSB.stableKeys().some(k=>k==='pixelPigskin.idx'||k.indexOf('pixelPigskin.s.')===0)}catch(e){return false}}
function btOffer(){if(!btNeedAsk()||document.getElementById('btof'))return false;const d=document.createElement('div');d.id='btof';d.className='btof';d.setAttribute('role','dialog');d.setAttribute('aria-label','Beta');
 d.innerHTML=`<div class="card"><h3>PIXEL PIGSKIN BETA</h3><p>Copy your leagues from the regular game into beta? (The regular game keeps its own.)</p><div class="row" style="justify-content:center"><button class="btn" data-bt="copy">COPY</button><button class="btn alt" data-bt="fresh">START FRESH</button></div></div>`;
 document.body.appendChild(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-bt]');if(!b)return;
  if(b.dataset.bt==='copy'){LSB.copy();lsSet(BT_ASK,'copy');try{location.reload()}catch(x){quiet('bt:on click',x)}}else{lsSet(BT_ASK,'fresh');d.remove()}});return true}
if(IS_BETA)addEventListener('load',()=>setTimeout(btOffer,300));
