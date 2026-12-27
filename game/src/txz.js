/* ---------- v5.89 (#536) TWO DEVICE CHOICES (SETTINGS > DEVICE), one object, TXZ:
   TEXT SIZE  NORMAL / LARGE. LARGE makes the words about 15% bigger: every px font size in the page's own style sheets is multiplied (up to 24 px; bigger titles stay), and the text drawn on the field
              gets the same floor (p4-draw.js TX_MIN x TXZ.k). Never chosen = the phone's own text size decides where the browser tells it (iPhone: the size of the system's body font; others: the
              browser's default font size). NORMAL leaves every size as written.
   BUTTONS    RIGHT / LEFT. LEFT puts SNAP, PLAY CALL, RUN and CHECK in the lower LEFT corner in both engines. The buttons sit behind the ball so they never cover a man, so the offense then drives
              right (driveL in p1.js: it goes before the league's own LEFT / RIGHT). RIGHT = as before. ---------- */
const TXZ=(()=>{const K=1.15,MAX=24,T={k:1,on:false};let orig=null;
 const phone=()=>{try{const p=document.createElement('p');p.textContent='x';p.style.cssText='position:absolute;visibility:hidden;font:-apple-system-body';document.body.appendChild(p);const ios=CSS.supports('font','-apple-system-body')?parseFloat(getComputedStyle(p).fontSize)/17:0;
   p.style.cssText='position:absolute;visibility:hidden;font-size:medium';const md=parseFloat(getComputedStyle(p).fontSize)/16;p.remove();return Math.max(ios,md)}catch(e){return 1}};
 T.pick=()=>{const v=setRaw('textsize');return v==='large'||v==='normal'?v:phone()>=1.12?'large':'normal'};
 const up=s=>String(s).replace(/(\d*\.?\d+)px/g,(m,n)=>+n>0&&+n<=MAX?Math.round(n*K*100)/100+'px':m);
 /* every place a px font size is written: font-size, and the --t0..--t4 sizes the kit uses */
 const walk=(rules,f)=>{for(const r of rules){if(r.style)f(r.style);if(r.cssRules&&r.cssRules.length)walk(r.cssRules,f)}};
 function find(){orig=[];for(const sh of document.styleSheets){let R;try{R=sh.cssRules}catch(e){continue}if(!R)continue;walk(R,st=>{for(const p of['font-size','--t0','--t1','--t2','--t3']){const v=st.getPropertyValue(p);if(v&&/\dpx/.test(v)&&up(v)!==v)orig.push([st,p,v,st.getPropertyPriority(p)])}})}}
 T.apply=()=>{const on=T.pick()==='large';if(on===T.on)return;if(!orig)find();for(const[st,p,v,pr]of orig)try{st.setProperty(p,on?up(v):v,pr)}catch(e){quiet('txz:apply',e)}T.on=on;T.k=on?K:1;document.documentElement.classList.toggle('txl',on);try{fit()}catch(e){quiet('txz:apply',e)}};
 T.left=()=>setGet('hand')==='left';
 const row=(cl,l,at,cur,ch,note)=>stRow(cl,l,ch.map(([v,t])=>`<button class="btn xs ${v===cur?'sel':'alt'}" data-${at}="${v}" aria-pressed="${v===cur}">${t}</button>`).join(''),note);
 T.rowText=()=>row('txzw','TEXT SIZE','txz',T.pick(),[['normal','NORMAL'],['large','LARGE']],'Large: the words are about 15% bigger, on the field too.');
 T.rowHand=()=>row('hndw','BUTTONS','hnd',T.left()?'left':'right',[['left','LEFT'],['right','RIGHT']],'Left: SNAP, PLAY CALL and CHECK sit in the lower left corner, and your offense drives to the right.');
 const paint=(cl,at,v)=>document.querySelectorAll('.'+cl+' [data-'+at+']').forEach(b=>{const s=b.getAttribute('data-'+at)===v;b.classList.toggle('sel',s);b.classList.toggle('alt',!s);b.setAttribute('aria-pressed',s?'true':'false')});
 T.hand=v=>{setSet('hand',v);try{if(G&&S&&G.mode!=='live'){FLIP=driveL();cam.x=camTarget();updCtl();if(N3.v&&typeof N3.v.flip==='function')N3.v.flip(n3VFlip())}}catch(e){quiet('txz:hand',e)}};
 document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-txz],[data-hnd]');if(!b)return;if(b.dataset.txz){setSet('textsize',b.dataset.txz);T.apply();paint('txzw','txz',b.dataset.txz)}else{T.hand(b.dataset.hnd);paint('hndw','hnd',b.dataset.hnd)}}catch(x){quiet('txz:on click',x)}});
 const go=()=>{try{T.apply()}catch(e){quiet('txz:go',e)}};if(document.body)go();else addEventListener('DOMContentLoaded',go);return T})();
