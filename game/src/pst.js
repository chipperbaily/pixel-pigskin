/* ---------- v5.95 (#608, group 1) THE PAGE AFTER A GAME ----------
   By Art's approved pictures: his player cheers (win), hangs his head (loss) or stands (tie), one big score, one line (the best player, the credits, the place), then the next step, STATS and SHARE. Nothing to scroll for that.
   Nothing is lost: what the page said before (recap, coach's note, milestones, how did it feel, highlights) stands under it; GAME STATS is gst.js. The buttons are the page's own, moved up, so what they do is unchanged.
   After a league game, a simmed game, RANKED and SCRIMMAGE; not ONE DRIVE, DEFENSE ONLY, the TRAINING ROOM or online. One name: PST.
     PST.pstDress({win, tie, a, b, me, op, cr, kind})  kind = 'lg' | 'rk' | 'ex' */
const PST=(()=>{
const coin='<svg class="pscn" viewBox="0 0 20 20" width="18" height="18" aria-label="credits"><circle cx="10" cy="10" r="9" fill="var(--c-y)" stroke="var(--c-page)" stroke-width="1"/><path d="M10 4l1.8 3.9 4.2.5-3.1 2.9.8 4.2L10 13.4l-3.7 2.1.8-4.2L4 8.4l4.2-.5z" fill="var(--c-page)"/></svg>';
/* whose player: the ranked team, or the team of this game (a sandbox team is dressed from its colors) */
function team(kind){try{if(kind==='rk'||S&&S.mt)return MTE.look('rk');return MTE.mine()}catch(e){quiet('pst:team',e);return null}}
const conf=(t)=>{const P=[t.c,t.d,t.k.e];let s='';for(let i=0;i<26;i++)s+=`<i style="left:${(i*37)%100}%;background:${P[i%3]};animation-delay:${(i*.13%1.9).toFixed(2)}s;animation-duration:${(2.3+i%5*.35).toFixed(2)}s"></i>`;return`<div class="pscf" aria-hidden="true">${s}</div>`};
function pstDress(d){try{const p=$('post');if(!p||p.querySelector('.psh'))return;const t=team(d.kind);if(!t)return;
 const q=s=>p.querySelector(s),txt=s=>{const e=q(s);return e?e.textContent.trim():''},big=!!d.title,h=document.createElement('div'),f=document.createElement('div');
 const kids=[...p.childNodes];h.className='psh '+(d.win?'w':d.tie?'t':'l');f.className='psf';
 const place=txt('.ssst').replace(/^Place:\s*/i,'').replace(/\.$/,'').replace(/\bDIV\b/,'Div'),pog=txt('.awpog').replace(/^Player of the game:?\s*/i,''),rk=q('.rkpost'),ms=[...p.querySelectorAll('.awms')].map((e,i)=>i?e.textContent.trim().replace(/^Milestone: /,''):e.textContent.trim());
 h.innerHTML=`${MTE.stand(d.win?t.c:'#1b2440')}${d.win?conf(t):''}<div class="psm" aria-hidden="true">${MTE.man(t,d.win?'w':d.tie?'b':'l',300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}</div>
 <div class="psr"><h1>${big&&d.win?'CHAMPIONS!':d.win?'YOU WIN!':d.tie?'ALL EVEN':d.kind==='rk'?'YOU LOST':'TOUGH ONE'}</h1>
 <div class="pss"><div class="${d.win||d.tie?'on':''}"><small>${hmEsc(d.a)}</small><b>${d.me}</b></div><div class="${d.tie||!d.win?'on':''}"><small>${hmEsc(d.b)}</small><b>${d.op}</b></div></div>
 <div class="psl">${pog?`<span>${hmEsc(pog)}</span>`:''}${d.cr?`<span>+${d.cr} ${coin}</span>`:''}${place?`<span>${hmEsc(place)}</span>`:''}${d.ot?'<span>Overtime</span>':''}${d.note?`<span>${hmEsc(d.note)}</span>`:''}</div><div class="psb"></div></div>${ms.length?`<p class="psms">${hmEsc(ms.join(', '))}</p>`:''}`;
 if(rk)h.querySelector('.psl').replaceWith(rk);else if(!h.querySelector('.psl').children.length)h.querySelector('.psl').remove();
 kids.forEach(k=>{if(k!==rk)f.appendChild(k)});p.append(h,f);const B=h.querySelector('.psb'),mv=(e,label,alt)=>{if(!e)return null;e.classList.toggle('alt',!!alt);if(label)e.textContent=label;B.appendChild(e);return e},mk=(label,fn,id)=>{const b=document.createElement('button');b.type='button';b.className='btn alt';b.textContent=label;if(id)b.id=id;b.onclick=fn;return b};
 const go=f.querySelector('#bPostGo'),again=f.querySelector('#bAgain'),rb=f.querySelector('#bRkBack'),sh=f.querySelector('[data-aws]');let home=null;
 if(d.kind==='rk'){{const a=mk('PLAY AGAIN',()=>{try{rkLand();rkGo()}catch(e){quiet('pst:again',e)}},'bRkAgain');a.classList.remove('alt');B.appendChild(a);mv(rb,'',1)}}
 else if(again){mv(again,'',0);home=go}else mv(go,'',0);
 const box=f.querySelector('#bBox');if(box){box.classList.add('alt');if(rb)B.insertBefore(box,rb);else B.appendChild(box)}else if(!d.sim){const more=mk('STATS',()=>{f.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});setTimeout(()=>{if(p.scrollTop<40)f.scrollIntoView({block:'start'})},450)},'bPostSt');B.appendChild(more)}mv(sh,'',1);for(const e of f.querySelectorAll('#rtp,.pdn'))h.querySelector('.psr').insertBefore(e,B);   /* v6.04: How was it?, one row over the buttons */
 if(d.kind==='lg'&&go&&/NEXT/.test(go.textContent))home=mk('HOME',()=>{try{gameReset();openHome()}catch(e){quiet('pst:home',e)}},'bPostHm');
 if(d.kind==='rk')home=mk('HOME',()=>{try{rkLand();scrOvHide('rk');openHome()}catch(e){quiet('pst:home',e)}},'bPostHm');
 if(home){home.classList.add('alt','pshm');h.appendChild(home)}
 for(const r of f.querySelectorAll('.row'))if(!r.children.length)r.remove();
 if(d.sim)f.querySelectorAll('.fsim').forEach(e=>e.remove());   /* v6.34 (#688): the old result card under it said the same again. No STATS: a skipped game keeps only its score */
 p.scrollTop=0;const b=B.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}catch(e){quiet('pst:dress',e)}}
onEndShow('page',{after(c){const d=c.d;if(!d||!G||G.online||G.trn||G.dfo)return;if(!$('post')||!$('post').querySelector('#bPostGo,#bRkBack'))return;
 pstDress({win:d.gm>d.go,tie:d.gm===d.go,a:S.name,b:G.opp.name,me:d.exh?G.me:d.gm,op:d.exh?G.op:d.go,cr:d.cr,ot:!!G.ot,title:!!d.title,kind:c.rk?'rk':d.exh?'ex':'lg'})}});
{const f0=foSimShow;foSimShow=function(o,win,tie,mp,op,cr){const r=f0.apply(this,arguments);pstDress({win,tie,a:S.name,b:o.name,me:mp,op,cr,kind:'lg',note:'Skipped',sim:1});return r}}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PST})}catch(e){quiet('pst:start',e)}});
return{dress:pstDress}})();
