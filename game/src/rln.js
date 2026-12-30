/* ---------- v6.59 (#831, owner, on GRIDIRON: 'make report of end of play more like practice, a line at the top of the screen. the one line message stays until next play. use the whole top line. don't need name of player') ----------
   In a GRIDIRON game a play that the drive goes on from is told in ONE LINE that takes the whole top line, from MENU to the right edge, with the score and the clock small at its end, so no man on the field is hidden: what happened, why (when it is known: the same words as WHY?), the next down. It stays through the
   next line-up until the snap. The result box (p4-bnr.js) stays away for these plays (G.bn.ln); touchdowns, turnovers, kicks and quarter ends keep their box. The timer is the result's own, without PLAY DETAIL's extra time;
   PLAY DETAIL ON adds their defense, where there is room. PRACTICE has its own line (prc.js). On an upright phone, and while TIMEOUT stands in the scoreboard, it lies right under it.
   One name: RLN.
     RLN.text()   what the line says now, or '' */
const RLN=(()=>{
let L=null,app=null;
const END={BROKEN_UP:'BROKEN UP',OVERTHROWN:'OVERTHROWN',UNDERTHROWN:'TOO SHORT',DROPPED:'DROPPED',OUT_OF_BOUNDS:'OUT OF BOUNDS'};
const yds=g=>g===0?'NO GAIN':(g>0?'+'+g:'−'+(-g))+(Math.abs(g)===1?' YARD':' YARDS');
const OFF=true;   /* v6.61 (#861): he turned the line down (#848); the result box is back until the strip comes with play pack 75 */
const game=()=>{try{return!OFF&&!!G&&n3Game()&&!!N3.v&&N3.ready&&!G.trn&&!G.online&&!OL.on}catch(e){return false}};
/* the parts of the line: [class, words], from the play recap (p3.js rcFrom) and the pack's own facts (xpl.js); on DEFENSE ONLY there is no recap: the title as it is */
function parts(t,sub){const r=G.dfo?null:G.recap,o=[],dn=String(sub||'').split(' · ')[0].toUpperCase(),first=/^FIRST DOWN/.test(t);
 if(!r)o.push(['m',String(t).replace(/^SACK! /,'SACKED, ').replace(/-(?=\d)/,'−').replace(' YDS',' YARDS').replace('FIRST DOWN! ','')]);
 else if(r.kind==='incomplete')o.push(['m','INCOMPLETE']);
 else if(r.kind==='sack')o.push(['m','SACKED, '+yds(r.gain|0)]);
 else o.push(['m',yds(r.gain|0)+(r.kind==='complete'?', CATCH':', RUN')]);
 if(r){let w=r.rsn||'';if(!w&&r.kind==='incomplete'){const x=XPL.last(),e=x&&x.F&&x.F.thr&&x.F.thr.end;w=r.why||END[e]||''}if(w)o.push(['w',w])}
 if(first)o.push(['f','FIRST DOWN']);if(dn)o.push(['d',dn]);
 if(r&&r.def&&dtIsOn())o.push(['x','THEY RAN '+r.def]);
 return o}
{const s0=showBanner;showBanner=function(t,sub,secs,fn){const v=s0.apply(this,arguments);try{L=null;if(G&&G.bn&&(fn===continueDrive||fn===dfoUp&&!/^POSSESSION/.test(t))&&game()){const b=G.bn;b.ln=1;b.dl=null;if(!b.n3h)b.left=secs;L={g:G,b,p:parts(t,sub),h:!!b.n3h}}}catch(e){L=null;quiet('rln:showBanner',e)}return v}}
const on=()=>!!L&&L.g===G&&(G.mode==='banner'?G.bn===L.b&&!(L.b.pre>0):G.mode==='presnap')&&game();
function lnDraw(){try{const o=on();if(L&&!o&&!(G===L.g&&G.mode==='banner'&&G.bn===L.b))L=null;
 let e=document.getElementById('n3ln');if(!e){if(!o)return;e=document.createElement('div');e.id='n3ln';e.setAttribute('role','status');app=document.getElementById('app');app.appendChild(e)}
 if(app.classList.contains('lnon')!==o)app.classList.toggle('lnon',o);if(e.hidden===o)e.hidden=!o;if(!o)return;
 const $i=i=>document.getElementById(i),m=$i('bMenu').getBoundingClientRect(),a=app.getBoundingClientRect(),to=$i('bTo'),up=a.width>=560&&m.width>0&&!(to&&to.getClientRects().length),tx=i=>$i(i).textContent;
 const now=up?`<span class="lns">${hmEsc(tx('ghs1')+'-'+tx('ghs2')+'  '+tx('ghq')+' '+tx('ght'))}</span>`:'',tap=L.h&&G.mode==='banner',k=L.p.map(q=>q.join()).join('|')+tap+a.width+up+m.right;
 if(e.dataset.k===k){const s=e.querySelector('.lns');if(s&&s.outerHTML!==now)s.outerHTML=now;return}e.dataset.k=k;e.className=up?'up':'';e.style.left=up?Math.ceil(m.right-a.left+4)+'px':'';
 e.innerHTML=L.p.map(q=>`<span class="ln${q[0]}">${hmEsc(q[1])}</span>`).join('')+(tap?'<span class="lnt">TAP FOR THE NEXT PLAY</span>':'')+now;
 const cut=()=>e.scrollWidth>e.clientWidth+1,x=e.querySelector('.lnx');if(cut()&&x)x.remove();if(cut())e.classList.add('sm');{const t=e.querySelector('.lnt');if(cut()&&t)t.textContent='TAP'}if(cut()&&e.querySelector('.lnw'))e.querySelector('.lnw').remove()}catch(x){quiet('rln:draw',x)}}
{const b0=bnBox;bnBox=function(){lnDraw();return b0.apply(this,arguments)}}
return{text:()=>on()?L.p.map(q=>q[1]).join(', '):'',draw:lnDraw}})();
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RLN})}catch(e){quiet('rln:start',e)}});
