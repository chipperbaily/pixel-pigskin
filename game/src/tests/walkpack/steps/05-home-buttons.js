// ONE HOME, SAME PLACE (v5.23 #262) and HOME's buttons.
pp.ttlShow(true);await W(150);const tx=[...document.querySelectorAll('#ttl button')].filter(b=>b.offsetParent).map(b=>b.innerText.replace(/\s+/g,' ').trim());
for(const want of['QUICK PLAY','RANKED','FRIENDS','DAILY','LEAGUES','HOW TO PLAY'])ok(tx.some(x=>x.startsWith(want)),'HOME has '+want);
pp.openHelp();await W(200);const h=document.querySelector('#top .hcb[data-shh="home"]'),tp=document.querySelector('#top');
const r=h&&h.getBoundingClientRect(),rule=tp&&tp.getBoundingClientRect().bottom;ok(r&&r.height>=44&&r.bottom<=rule-3&&r.right>innerWidth-120,'HOW TO PLAY: HOME at the top right, '+(r?Math.round(r.height):0)+' px tall, '+(r?Math.round(rule-r.bottom):0)+' px above the rule');
