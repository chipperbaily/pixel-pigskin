// PLAY CARDS = PLAY WINDOWS (#295, v5.38): in the PLAYBOOK (from HOME), a tap on every play card (SIMPLE / ADVANCED: a play; BASIC: a concept) opens the play window
// with that card's name on top, at every offense level; BACK closes it.
pp.ttlShow(true);await W(300);const hb=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='PLAYBOOK');if(hb)hb.click();await W(400);
ok(!!hb&&(document.querySelector('.screen.on')||{}).id==='book','HOME > PLAYBOOK opens the playbook');
for(const lv of['SIMPLE','BASIC','ADVANCED']){try{pp.dciClose()}catch(e){}pp.ofxSet(lv);pp.openBook();await W(300);
 const cards=[...document.querySelectorAll('[data-bpi],[data-bpc]')].filter(b=>b.getBoundingClientRect().width);let bad=[],n=0;
 for(const k of cards.map(b=>b.dataset.bpi!=null?['bpi',b.dataset.bpi]:['bpc',b.dataset.bpc])){
  const b=document.querySelector('[data-'+k[0]+'="'+k[1]+'"]');if(!b){bad.push(k.join('=')+' gone');continue}
  const want=((b.querySelector('.bkn1')||b).textContent||'').trim();n++;b.click();await W(40);
  const h=document.querySelector('#dcip h2'),t=h?h.textContent.trim():'';
  if(!want||t!==want)bad.push(want+' / '+t);
  const back=document.querySelector('#dcip [data-dcic]');if(back)back.click();else try{pp.dciClose()}catch(e){}await W(30);
  if((document.querySelector('.screen.on')||{}).id!=='book'){pp.openBook();await W(150)}}
 ok(n>0&&!bad.length,lv+': '+n+' play cards each open the play window with their own name'+(bad.length?' BAD '+bad.slice(0,3).join(' | '):''))}
try{pp.dciClose()}catch(e){}try{pp.ofxSet('BASIC')}catch(e){}try{pp.ttlShow(true)}catch(e){}
