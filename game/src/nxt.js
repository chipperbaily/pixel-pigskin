/* ---------- v5.96 (#608, group 2) THE NEXT GAME ----------
   By Art's approved pictures: his player and the rival's face each other in the uniforms they'd wear, the week, both names with rank and record, one tip in plain words, PLAY GAME and SKIP GAME. SCOUT opens the rest. The TO DO box is gone: a green number on TEAM (sh.js) says how many upgrades he can afford.
   A tap on his name = his next uniform (a long list opens the sheet, fo.js); the rival's name opens the sheet. What else the page had (a saved game's line, injuries, season news, the linked league, the level) stands under it; NEWS goes there and shows only when there is something.
   One name: NXT.   NXT.html()  the page, for hbHub     NXT.paint()  draw it again     NXT.wait(title, text, more)  the page of a season that is over for him in a linked league */
const NXT=(()=>{
const D={sc:false};
const TIP={blitz:['They blitz a lot.','Throw it quick!'],bend:['They sit back deep.','Take the short throws!'],man:['They cover one on one.','Crossing routes get open!'],run:['They crowd the line.','Throw over them!'],disg:['They hide what they play.','Look again after the snap!'],bal:['They mix it up.','So should you!']};
const cap=t=>t?t[0].toUpperCase()+t.slice(1):'',low=t=>String(t||'').toLowerCase();
/* the two teams as the menus' art; a classic season's rival is dressed from his colors */
const side=(x,o)=>MTE.rec(x||{id:1,name:o.name,col:{c:o.cobj.c,d:o.cobj.d||'#ffffff'},wd:null},!!x);
const styKey=o=>{try{return dsHubOK()&&SCOUT_ON()?dsOppKey(o):null}catch(e){return null}};
/* the last game against them this season: [won, 'you won 24-17'] */
function last(o,L){try{if(!L)return'';for(let w=S.week-1;w>=0;w--)if(lgOpp(w,L.me)===o.id&&(L.res||[])[w]){const r=L.res[w],q=r.slice(2);return r[0]==='W'?'you won '+q:r[0]==='L'?'you lost '+q:'a tie, '+q}}catch(e){quiet('nxt:last',e)}return''}
function scout(o,L,k){
 const num=!!styShows('numbers'),bar=(n,a,b)=>`<div class="nxb"><b>${num?stdR1(a).toFixed(1):''}</b><span class="me"><i style="width:${clamp(a,0,10)*10}%"></i></span><em>${n}</em><span><i style="width:${clamp(b,0,10)*10}%"></i></span><b>${num?stdR1(b).toFixed(1):''}</b></div>`;
 const off=scoutTxt(L||S.std?styTeam(o.id,1):persHubOK()?persRec(persCur('cl')):null),q=k&&dsScout(k,S.plays,o.name),ln=(a,b)=>b?`<p><b>${a}:</b> ${hmEsc(b)}</p>`:'',beat=q?q.plays.length?q.plays.map(plTitle).join(', '):DS_STY[k].kind:'';
 return`<div class="nxsc" role="dialog" aria-label="Scouting ${hmEsc(o.name)}"><div class="nxsh"><h3>SCOUTING</h3><button type="button" data-nx="x" aria-label="Close">&times;</button></div>${bar('OFFENSE',hbOff(),o.off)}${bar('DEFENSE',S.r.def,o.def)}
 ${ln('They',q?q.line.replace(/^They /,''):'')}${ln('Offense',off)}${ln('Beat them',beat)}${ln('Last time',last(o,L))}${!q&&!off?`<p>${hbMatchLine(o)}</p>`:''}</div>`}
/* what stands under the page: only what there is */
function news(o,L){const a=[awRvBanner(),gsLine2(),S.last&&!/^SEASON \d+ · NO AGING/.test(S.last)?`<p>${sc('LAST: '+hmEsc(S.last))}</p>`:'',S.std?(t=>t?`<p class="hbinj">${sc(t)}</p>`:'')(rrInjLine()):'',upNoteHub(),styUpNote(),pbNoteHub()].filter(Boolean),b=[S.lnk?lnLine():'',S.std?rrDraftDay()+rrYours():''].filter(Boolean);
 return{n:(a.length?1:0)+b.length,h:(a.length?`<div class="card hbw nxnw">${a.join('')}</div>`:'')+b.join('')+`<div class="row nxlv"><button type="button" class="btn xs alt lvgo" data-lvgo="1">Level: ${hmEsc(lvNext())}</button>${persHubOK()?persBtn('cl'):''}</div>`}}
const SWP='<svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M0 3h11V0l5 4-5 4V5H0zM16 9H5v3L0 8" fill="var(--c-y0)"/></svg>';
const home='<button type="button" class="nxhm" data-nx="home">HOME</button>';
function nxtHtml(){if(GSP.at('lg'))return GSP.html();
 const L=S.lg?LG():null,o=hbNext(),me=L?L.teams[L.me]:null,op=L?L.teams[o.id]:null,away=o.home===false;
 if(L)try{foDressT(me,away);foDressT(op,!away);FO.reg.next={a:{kind:'lg',t:me,away,name:me.name,role:'YOU',who:'YOUR TEAM.',sub:L.name},b:{kind:'lg',t:op,away:!away,name:o.name,role:'',who:'OPPONENT.',sub:L.name}}}catch(e){quiet('nxt:dress',e)}
 const a=L?MTE.rec(me,true):MTE.mine(),f=L&&GSP.foe('lg',GSP.lgKey(),op,lgUni(me)||defaultUni(me.col),foTU(FO.reg.next.b),L),b=L?GSP.figure(op,f.u):side(op,o),rk=id=>{const r=L?LGX.rank(id):0;return r?`<i>#${r}</i> `:''},rec=id=>L?hbRec(L.rec[id]):'';
 const po=S.phase!=='reg',kind=L&&!po?awRvBanner()?'Rivalry week':cap(low(lgKind(L.me,o.id))):'',seed=id=>po&&L&&L.seed&&L.seed[id]?'Seed '+L.seed[id]:'',wear=L?cap(low(foWear(FO.reg.next.a)))+(foWear(FO.reg.next.a)==='MIXED'?'':' uniform'):'';
 const k=styKey(o),t=k&&TIP[k],nw=news(o,L),bar=hbBar(L);
 return`<div class="nx"><div class="nxs"><div class="nxl">${MTE.stand(a.c)}</div><div class="nxr">${MTE.stand(b.c)}</div><i class="nxd" aria-hidden="true"></i>
 <div class="nxm a" aria-hidden="true">${man(a)}</div><div class="nxm b" aria-hidden="true">${man(b,1)}</div>
 <div class="nxt"><div class="nxw">${hmEsc(L?lgLabel():nextLabel())} <small>${hmEsc(siteTxt(o.home))}</small></div>${nw.n?`<button type="button" class="nxhm nxnb" data-nx="news">NEWS</button>`:''}</div>${home}
 <div class="nxc"><b class="nxvs" aria-label="versus">VS</b>${t?`<button type="button" class="nxtp" data-nx="scout" aria-expanded="${D.sc}">${t[0]}<br>${t[1]}<b>SCOUT</b></button>`:`<button type="button" class="nxtp" data-nx="scout" aria-expanded="${D.sc}">${hbMatchLine(o)}<b>SCOUT</b></button>`}</div>
 ${L?`<button type="button" class="nxn a" data-nx="uni" aria-label="${hmEsc(me.name)}, ${hmEsc(wear)}: change the uniform"><b>${rk(L.me)}${hmEsc(me.name)} <u>${rec(L.me)}</u></b><small>${hmEsc([seed(L.me),wear].filter(Boolean).join(' · '))} ${SWP}</small></button><button type="button" class="nxn b" data-nx="uni" aria-label="${hmEsc(o.name)}: change their uniform"><b>${rk(o.id)}${hmEsc(o.name)} <u>${rec(o.id)}</u></b><small>${hmEsc(f.n?cap(low(f.n))+' uniform':[seed(o.id),kind].filter(Boolean).join(' · ')||'Opponent')} ${SWP}</small></button>`
 :`<div class="nxn a"><b>${hmEsc(S.name)} <u>${hbRec(S)}</u></b><small>You</small></div><div class="nxn b"><b>${hmEsc(o.name)}</b><small>Opponent</small></div>`}
 <div class="nxg" role="group" aria-label="Game actions">${bar}</div>${D.sc?scout(o,L,k):''}</div><div class="nxu">${nw.h}</div></div>`}
const fit=s=>s.replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" '),man=(t,f)=>fit(MTE.man(t,'b',220,f));
/* a linked league whose season is over for him while the commissioner has not moved on */
const nxtWait=(title,text,more)=>{const a=MTE.mine();return`<div class="nx"><div class="nxs nxwt"><div class="nxl">${MTE.stand(a.c)}</div><div class="nxm a" aria-hidden="true">${man(a)}</div>${home}<div class="nxwx"><h2>${title}</h2><p>${text}</p><small>${hmEsc(S.name)} ${hbRec(S)}</small></div></div><div class="nxu">${more}</div></div>`};
function nxtPaint(){if(UI.scr!=='hub')return;const h=$('hub'),t=h.scrollTop,q=$('bknag');h.innerHTML=hbHub();const n=h.querySelector('.nxs');if(q&&n)n.appendChild(q);h.scrollTop=t}
/* a tap on a name: that team's next uniform, HOME, AWAY, ... its own ones (the rival's too, for this game only: gsp.js, v6.26) */
function uni(k){const T=FO.reg.next&&FO.reg.next[k];if(!T)return;if(k==='b'){const L=LG(),me=L.teams[L.me],f=GSP.foe('lg',GSP.lgKey(),T.t,lgUni(me)||defaultUni(me.col),foTU(T),L);GSP.nextFoe('lg',GSP.lgKey(),T.t,f.u);nxtPaint();const q=$('hub').querySelector('.nxn.b');if(q)q.focus({preventScroll:true});return}if(T.kind==='lg')foDressT(T.t,T.away);const wd=foWd(T.t),us=czUnis(wd),s=foSel(T),i=us.findIndex(u=>CZ_C.every(([k])=>s[k]===Math.min(u.i,wd[k].length-1)));
 const n=us[(i+1)%us.length];foSetSel(T,sel=>{for(const[k]of CZ_C)sel[k]=Math.min(n.i,wd[k].length-1)});nxtPaint();const f=$('hub').querySelector(`.nxn.${k}`);if(f)f.focus({preventScroll:true})}
$('hub').addEventListener('click',e=>{try{const b=e.target.closest('[data-nx]');if(!b){if(D.sc&&!e.target.closest('.nxsc')&&!e.target.closest('button')){D.sc=false;nxtPaint()}return}const k=b.dataset.nx;
 if(k==='home'){D.sc=false;openHome()}else if(k==='uni')uni(b.classList.contains('b')?'b':'a');else if(k==='news'){const u=$('hub').querySelector('.nxu');u.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}
 else{D.sc=k==='scout'?!D.sc:false;nxtPaint();const f=$('hub').querySelector(D.sc?'.nxsc button':'[data-nx=scout]');if(f)f.focus({preventScroll:true})}}catch(x){quiet('nxt:click',x)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&D.sc&&UI.scr==='hub'){D.sc=false;nxtPaint();e.stopImmediatePropagation()}},true);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{NXT})}catch(e){quiet('nxt:start',e)}});
return{html:nxtHtml,paint:nxtPaint,wait:nxtWait}})();
