/* ---------- v5.98 (#608, groups 3 and 4) THE CARDS PLAY CALL, THE DEFENSE CALL AND THE PLAYBOOK SHARE ----------
   By Art's approved pictures (ready\clean-3, clean-4): one bar on top, six big cards on a screen, nothing scrolls; the (i) opens the info page. One name: KC.
     KC.card({at, n, w, pic, tag, tc, ring, on, info, aria})  one card: at = the attributes of its button, tc 'y' = the yellow tag, info = the attributes of its (i)
     KC.page(head, line, cards)  the screen   KC.tabs(list, on, attr)   KC.pager(pg, n)   KC.panel(title, rows, foot)   KC.play(i) / KC.def(d)  the pictures   KC.after(root)  draws and fits them */
const KC=(()=>{
const PER=6,sv=(w,h,d,x)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${d}</svg>`;
const X=sv(20,20,'<path d="M3 3 17 17M17 3 3 17" stroke="currentColor" stroke-width="4.5"/>'),L=sv(14,22,'<path d="M13 1V21L1 11Z" fill="currentColor"/>'),R=sv(14,22,'<path d="M1 1V21L13 11Z" fill="currentColor"/>'),
 I=sv(26,26,'<circle cx="13" cy="13" r="11" fill="#080c18" stroke="#fff" stroke-width="2"/><path d="M13 11.5V19M13 6.5V9" stroke="#fff" stroke-width="3"/>'),MENU=sv(24,20,'<path d="M1 3H23M1 10H23M1 17H23" stroke="currentColor" stroke-width="4"/>'),
 STAR=on=>sv(28,28,`<path d="M14 2.500 17.500 10.200 26 11.200 19.700 16.900 21.400 25.300 14 21.100 6.600 25.300 8.300 16.900 2 11.200 10.500 10.200Z" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="2.200"/>`);
const card=c=>`<div class="kc${c.ring?' ring':''}${c.on?' on':''}"><button type="button" class="kcb" ${c.at} aria-label="${hmEsc(c.aria||c.n+'. '+c.w)}"${c.on?' aria-pressed="true"':''}>${c.pic}<span class="kcn"><b>${hmEsc(c.n)}</b><span>${hmEsc(c.w)}</span></span></button>${c.tag?`<em class="kct${c.tc?' '+c.tc:''}">${hmEsc(c.tag)}</em>`:''}${c.info?`<button type="button" class="dci" ${c.info} aria-label="About ${hmEsc(c.n)}">${I}</button>`:''}</div>`;
const page=(head,line,cards,cls)=>`<div class="kp${cls?' '+cls:''}"><header class="kph">${head}</header>${line?`<div class="kps">${line}</div>`:''}<div class="kg">${cards}</div></div>`;
const tabs=(l,on,at,lab)=>`<nav class="ktabs" role="tablist" aria-label="${lab||'Kinds'}">${l.map(([k,t])=>`<button type="button" role="tab" ${at}="${k}" class="${k===on?'on':''}" aria-selected="${k===on}">${t}</button>`).join('')}</nav>`;
const pager=(pg,n)=>n>1?`<button type="button" class="kbt kpg" data-kpg="1" aria-label="Page ${pg+1} of ${n}, next page">${pg+1}/${n} ${R}</button>`:'';
const btn=(at,t,s,y)=>`<button type="button" class="kbt${y?' y':''}" ${at}>${t}${s?`<small>${s}</small>`:''}</button>`;
/* rows = [[attributes, name, words, number, on]] */
const panel=(t,rows,foot)=>`<div class="kpn" role="dialog" aria-label="${t}"><div class="kpb"><div class="kpt"><b>${t}</b><button type="button" class="kx" data-kpx aria-label="Close">${X}</button></div>${rows.map(([at,n,w,c,on])=>`<button type="button" class="kpr${on?' on':''}" ${at}${on!=null?` aria-pressed="${!!on}"`:''}><span>${n}<small>${w}</small></span>${c!==''&&c!=null?`<b>${c}</b>`:''}</button>`).join('')}${foot||''}</div></div>`;
const play=i=>`<canvas data-gb="${i}" aria-hidden="true"></canvas>`,def=d=>`<i class="kcd" aria-hidden="true">${dcSide(d)}</i>`;
/* the canvases take the size they have on the screen; a line that is too long gets smaller, then takes a second row: never cut */
function kcAfter(root,fl){try{const q=Math.min(2,Math.max(1,window.devicePixelRatio||1))*(innerWidth<700?1.5:1);
  for(const c of root.querySelectorAll('canvas[data-gb],canvas[data-fntc]')){const p=c.dataset.gb!=null?S.plays[+c.dataset.gb]:c._p,w=c.clientWidth||268,h=c.clientHeight||114;if(!p)continue;c.width=Math.round(w*q);c.height=Math.round(h*q);thumbBig(c,p,fl)}
  for(const e of root.querySelectorAll('.kcn>b,.kcn>span')){e.style.fontSize='';e.classList.remove('two');let f=parseFloat(getComputedStyle(e).fontSize);const m=e.tagName==='B'?13:12.5;while(e.scrollWidth>e.clientWidth+1&&f>m){f-=.5;e.style.setProperty('font-size',f+'px','important')}if(e.scrollWidth>e.clientWidth+1)e.classList.add('two')}}catch(e){quiet('cards:after',e)}}
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{for(const id of['pcs','dcs','book']){const e=$(id);if(e&&e.classList.contains('on')&&e.querySelector('.kg'))kcAfter(e)}},150)});
return{PER,X,L,R,MENU,STAR,card,page,tabs,pager,btn,panel,play,def,after:kcAfter}})();
