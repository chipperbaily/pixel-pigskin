/* ---------- v6.16 (#594) PROFILES ----------
   By Art's approved pictures (trophy-room, 100 and 101). MY PROFILE: his player on the background he picked, nickname, rank, best rank, record, streak, days in a row in DAILY, a shelf with his best things (it opens the TROPHY ROOM), MY TEAM and BACKGROUND. It works signed out too, on this phone.
   A FRIEND: the same page from what his profile already shares (fd.js FD.list: tm the team, r g pk, cr the record, dy DAILY, se the season emblems, rg the KNOCKOUT rings, ti the league titles); what is missing stays out. His shelf opens his trophies, or only his SEASONS when he shares no rings and titles yet (an older version). PLAY A GAME, and REMOVE, which asks.
   THE BACKGROUND rides in the ranked team's wardrobe as k.b (mte.js fix), so it goes with the account and needs no new key there; none = FIELD, also for somebody with an older version. What opens one: MTE.needs().bg (a pack may move it).
   One name: PRF.      PRF.open(uid, ret)  no uid = mine; ret = what BACK does      PRF.shut()      ---------- */
const PRF=(()=>{
const D={u:'',ret:null,bg:false},BG=[['field','FIELD'],['team','TEAM'],['rays','RAYS'],['dia','DIAMOND']],up=s=>hmEsc(String(s||'').toUpperCase());
const dark=(c,n)=>PPTEAM.mix(c,'#0b0b18',n);
/* a background; small = the picture on its button */
function bgOf(id,c,d,small){const css=id==='team'?`repeating-linear-gradient(115deg,${dark(c,.35)} 0 ${small?'11px':'74px'},${dark(d,.45)} ${small?'11px 15px':'74px 96px'})`:id==='rays'?`repeating-conic-gradient(from 0deg at 50% ${small?'100%':'62%'},${dark(c,.3)} 0 10deg,${PPTEAM.mix(dark(c,.3),d,.3)} 10deg 20deg)`:id==='dia'?'radial-gradient(circle at 50% 12%,#cfe0ff 0,#5f7fc4 16%,#1b2f66 48%,#0a1330 88%)':'';
 return id==='field'||!css?(small?`<i style="background:linear-gradient(${dark(c,.3)} 62%,#2f8f3a 62%)"></i>`:MTE.stand(c)):`<i style="background:${css}"></i>`}
const mine=()=>MTE.look('rk'),bgId=t=>{const b=t&&t.k&&t.k.b;return BG.some(x=>x[0]===b)?b:'field'},needOf=id=>(MTE.needs().bg||{})[id]|0,openTo=id=>RTX.rtKey()>=needOf(id);
/* everything the page shows: {me, uid, nick, team, t the team to draw, r, g, pk, w, l, ws, days, sb} ; -1 or null = not known */
function data(u){const f=u?(FD.list||[]).find(x=>x.uid===u&&!x.mine):null;
 if(u&&!f)return null;
 if(!f){const t=mine(),s=rkcInit(rkLoad());return{me:1,nick:(FD.me&&FD.me.nick)||fdMyNick()||'',team:t.n,t,r:s.r,g:s.r==null?0:Math.max(1,s.g|0),pk:rkPeak(),w:s.cw|0,l:s.cl|0,ws:s.ws|0,days:dlToday().streak,sb:TRO.best(),rr:KO.rings(),tt:TRO.titles()}}
 let t=null;try{if(f.tm){t=RTX.rtFix(f.tm);if(!t.n)t=null;else{t.pk=f.pk;if(!t.k)t.k=MTE.from(t)}}}catch(e){quiet('prf:team',e);t=null}
 const c=f.cr&&typeof f.cr==='object'?f.cr:null,y=f.dy&&typeof f.dy==='object'?f.dy:null,q=SEAX.seaOwn(f.se);
 return{uid:u,nick:f.nick,team:t?t.n:'',t:t||MTE.rec({id:0,name:f.nick||'FRIEND',col:{c:'#3a4a78',d:'#ffffff'}},true),r:f.r|0,g:f.g|0,pk:f.pk?f.pk|0:null,w:c?c.w|0:-1,l:c?c.l|0:0,ws:c?c.ws|0:null,days:y?dlRun(y.d|0)?y.st|0:0:null,sb:q,rr:TRC.rings(f.rg),tt:TRC.titles(f.ti)}}
/* the shelf: up to five, the newest emblem first, then rings, then league titles, then older emblems from the best down */
function shelf(d){const E=TRO.list(d.sb).filter(x=>x.k>=0),o=E.slice(0,1).map(x=>TRO.emb(x.i,x.k,48));(d.rr||[]).map((r,k)=>[k,r.n]).filter(x=>x[1]).reverse().slice(0,2).forEach(x=>o.push(PPRINGS.ring(x[0],x[1],48)));
 for(let i=(d.tt||[]).length;i>0&&o.length<4;i--)o.push(SOV.cup);
 for(const x of E.slice(1).sort((a,b)=>b.k-a.k||b.i-a.i))if(o.length<5)o.push(TRO.emb(x.i,x.k,48));return o}
const best=d=>{const sb=d.sb;let k=-1,s=0;for(const i in sb)if(sb[i]>k){k=sb[i];s=+i+1}if(k>=0)return`Best: ${RK_RANKS[k][0]}, season ${s}`;const r=(d.rr||[]).reduce((a,x)=>a+x.n,0),t=(d.tt||[]).length,w=(n,x)=>n?n+' '+x+(n===1?'':'s'):'';return[w(r,'ring'),w(t,'league title')].filter(Boolean).join(', ')};
const PEN='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>',LOCK='<svg width="12" height="15" viewBox="0 0 12 15" aria-hidden="true"><path d="M3 7V4a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1" y="7" width="10" height="7" fill="currentColor"/></svg>';
function pfHtml(){const d=data(D.u);if(!d)return'';const ran=d.g>0&&d.r!=null,ix=ran?rkRankIx(d.r):-1,px=d.pk?rkRankIx(d.pk):-1,box=(v,l)=>`<div><b>${v}</b><small>${l}</small></div>`,S3=[d.w<0?'':box(d.w+'-'+d.l,'Ranked'),d.ws==null?'':box(d.ws>0?'W'+d.ws:d.ws<0?'L'+-d.ws:'0','Streak'),d.days==null?'':box(d.days,'Daily, days in a row')].filter(Boolean),sh=shelf(d),bg=bgId(d.t),cup=!!d.me;
 return`<div class="prfp" role="group" aria-label="${d.me?'My profile':up(d.nick)}"><div class="prfb" aria-hidden="true">${bgOf(bg,d.t.c,d.t.d||'#ffffff')}</div><header class="rkh"><button type="button" class="kbt rkbk" data-prf="back"><i aria-hidden="true"></i>BACK</button><span></span><button type="button" class="kbt y" data-prf="home">HOME</button></header>
 <div class="prfm"><div aria-hidden="true">${MTE.man(d.t,'b',300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}</div>${d.team?`<b>${up(d.team)}</b>`:''}</div>
 <div class="prfr"><section class="prfi">${rkBadgeK(ran?ix+1:0,84,{label:false})}<div><h2>${up(d.nick||d.team)}${d.me&&d.nick?`<button type="button" data-prf="nick" aria-label="Change nickname">${PEN}</button>`:''}</h2><b>${ran?`${RK_RANKS[ix][0]}, ${d.r}`:d.me?'Find your rank':'Not placed yet'}</b>${ran&&px>=0?`<small>Best ever: ${RK_RANKS[px][0]}</small>`:''}</div></section>
 ${S3.length?`<div class="prfs" style="--n:${S3.length}">${S3.join('')}</div>`:''}
 ${D.bg&&d.me?`<section class="prfk"><header><b>BACKGROUND</b><button type="button" data-prf="bg">DONE</button></header><div>${BG.map(([id,t])=>`<button type="button" class="${bg===id?'on':''}${openTo(id)?'':' no'}" data-prf="b:${id}" aria-pressed="${bg===id}">${bgOf(id,d.t.c,d.t.d||'#ffffff',true)}<span>${openTo(id)?'':LOCK}${t}</span></button>`).join('')}</div>${D.say?`<p role="status">${D.say}</p>`:''}</section>`
 :`<button type="button" class="prft" data-prf="tr"><span class="trosh${sh.length?'':' no'}">${sh.length?sh.join(''):SOV.cup.repeat(3)}</span><span class="prfl"><b>TROPHIES</b><em>${cup?'TROPHY ROOM ›':best(d)||(d.rr||d.tt?'No trophies yet':'No emblem yet')}</em></span></button>
 <footer>${d.me?'<button type="button" class="stgo" data-prf="mt">MY TEAM</button><button type="button" class="stb" data-prf="bg">BACKGROUND</button>':`<button type="button" class="stgo" data-fd="play" data-u="${hmEsc(d.uid)}">PLAY A GAME</button><button type="button" class="stb" data-prf="rm">REMOVE</button>`}</footer>`}</div></div>`}
function pfPaint(sel){const e=scrOvMake('prf'),h=pfHtml();if(!h){prShut();return}e.innerHTML=h;const f=e.querySelector(sel||'.stgo');if(f)try{f.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function prShut(){scrOvHide('prf',true);D.bg=false;D.say=''}
function prOpen(u,ret){D.u=u||'';D.ret=ret||null;D.bg=false;D.say='';scrOvMake('prf');scrOvShow('prf');pfPaint()}
function prBack(){if(D.bg){D.bg=false;D.say='';pfPaint('[data-prf=bg]');return}const r=D.ret;prShut();if(r)r();else if(scrOvOn('fd'))fdDraw()}
function pickBg(id){if(!openTo(id)){D.say=`Reach ${RK_RANKS[needOf(id)-1][0]} in RANKED to open it.`;pfPaint(`[data-prf="b:${id}"]`);return}
 D.say='';const t=rtGet();if(!t.k)t.k=MTE.from(t);if(id==='field')delete t.k.b;else t.k.b=id;rtSet(t);pfPaint(`[data-prf="b:${id}"]`)}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-prf]');if(!b)return;const a=b.dataset.prf;
 if(a.startsWith('b:'))pickBg(a.slice(2));else if(a==='back')prBack();else if(a==='home'){prShut();scrOvHide('fd');openHome()}else if(a==='bg'){D.bg=!D.bg;D.say='';pfPaint(D.bg?'.prfk .on':'[data-prf=bg]')}
 else if(a==='mt'){prShut();scrOvHide('fd');MTE.open('fd')}else if(a==='nick'){prShut();FRP.nick()}
 else if(a==='tr'){const u=D.u,r=D.ret,d=data(u),go=()=>prOpen(u,r);prShut();if(u&&(d.rr||d.tt))TRO.friend({nick:d.nick,sb:d.sb,rings:d.rr,titles:d.tt,back:go});else if(u)TRO.seasons({sb:d.sb,back:go});else TRO.open(go)}
 else if(a==='rm'){const d=data(D.u);QBOX.ask({t:'Remove '+String(d.nick||'').toUpperCase()+'?',p:'You leave each other\'s friends lists.',b:[['KEEP'],['REMOVE',()=>{prShut();FRP.remove(d.uid)},'red']]})}
 else prOpen(a==='me'?'':a.slice(2))}catch(x){quiet('prf:click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PRF})}catch(e){quiet('prf:start',e)}});
return{open:prOpen,shut:prShut,back:prBack,_d:D}})();
