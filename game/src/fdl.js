/* v6.02 (#608, clean-7 and #627's 91 and 94): THE FRIENDS SCREENS, by Art's approved pictures. Left: your player, nickname, rank and friend code (signed out: the sign-in). Right, one at a time (WL.tab):
   f FRIENDS (one bar for what waits, the rows)   w WORLD (wl.js wlHtml)   a + ADD (six digits)   c GAME CODE (START A GAME or REJOIN, five digits, JOIN: the one place for friend games).
   PICK A NICKNAME and NO INTERNET are pages of their own. The number pad is ours, so the phone's keyboard stays away; a real keyboard and a pasted code work too. The actions are fd.js's data-fd, wl.js's data-wl
   and ol.js's data-ol. The room itself: rmp.js. One name for the others: FRP.
     FRP.open(tab, msg)  FRIENDS on that tab     FRP.code(c)  GAME CODE with c typed in     FRP.key(k)  a key of the pad     FRP.row(...)  a row (wl.js too)     FRP.typed()  the digits     FRP.pad(attr), FRP.boxes(digits, n)  the pad and the boxes (jnl.js too) */
const fdOrd=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
const FRP=(()=>{
const N={a:6,c:5},D={a:'',c:''};
const codeFmt=c=>{c=String(c||'');return c.length===6?c.slice(0,3)+' '+c.slice(3):c},rank=(g,r)=>g?hmEsc(rkRankName(r))+' '+r:'Not placed yet';
const HOMEB='<button type="button" class="kbt y" data-fd="home">HOME</button>';
/* a row: o = {i place, k badge, n name, r rank words, me, x what stands at the right, cls} */
const row=o=>`<li class="frr${o.me?' me':''}${o.cls||''}"><i class="p${o.i}">${o.i}</i>${rkBadgeK(o.k,32)}<b>${o.me&&FD.me||o.u?`<button type="button" class="frnk" data-prf="${o.me?'me':'u:'+hmEsc(o.u)}" aria-label="${hmEsc(o.n)}: profile">${hmEsc(o.n)}</button>`:hmEsc(o.n)}</b><small>${o.r}</small>${o.x||''}</li>`;
fdRow=function(r,i){const u=hmEsc(r.uid),iv=r.mine?null:fdInvFrom(r.uid),b=(a,t,c,d)=>`<button type="button" class="${c||'frb'}" data-fd="${a}" ${d||`data-u="${u}"`}>${t}</button>`;   /* a friend who invited me shows JOIN, never PLAY */
 return row({i:i+1,k:r.g?rkKey(r.r):0,n:r.nick,r:rank(r.g,r.r),me:r.mine,u:r.mine?'':r.uid,x:r.mine?'<em>YOU</em>':iv?b('join','INVITED YOU: JOIN','frb y',`data-room="${hmEsc(iv.room)}" data-id="${hmEsc(iv.id)}"`):b('play','PLAY')})};
/* ----- the left side ----- */
function left(){const t=MTE.look('rk'),out=FD.st==='out',c=fdCache(),me=FD.me,nick=me?me.nick:fdMyNick()||'',code=me?me.code:c.u===fdMyUid()?c.code:'',st=rkLoad(),g=me?me.g:st.g,r=me?me.r:st.r;let p;
 if(!acEmail())p=acOk()?'<h2>Keep a friends list</h2><small>See ranks. Invite with one tap.</small><button type="button" class="kbt y" data-ac="in">SIGN IN WITH GOOGLE</button><small class="ac13">You must be 13 or older.</small><button type="button" class="frlk" data-prf="me">My profile</button>':`<button type="button" class="kbt" data-prf="me">MY PROFILE</button>`;
 else p=`<button type="button" class="frid" data-prf="me" aria-label="My profile">${rkBadgeK(g?rkKey(r):0,34)}<span><b>${hmEsc(nick||t.n)}</b><small>${rank(g,r)}</small></span></button>${code?`<div class="frcd"><span><small>FRIEND CODE</small><b aria-label="Your friend code ${hmEsc(code)}">${hmEsc(codeFmt(code))}</b></span><button type="button" class="kbt y" data-fd="share">SHARE</button></div>`:''}`;
 return`<div class="frl" style="background:linear-gradient(${PPTEAM.mix(t.c,'#0b0b18',.45)} 0 50%,var(--kc-f2) 50%)"><button type="button" class="frm" data-fd="mt" aria-label="Change your uniform">${MTE.man(t,'b',300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}</button><div class="frp1">${p}</div></div>`}
/* ----- the number pad ----- */
const boxesOf=(v,n)=>[...Array(n)].map((_,i)=>`<i class="${i===v.length?'on':''}">${v[i]||''}</i>`).join(''),boxes=k=>boxesOf(D[k],N[k]);
const DEL='<svg width="28" height="22" viewBox="0 0 28 22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M9 3H26V19H9L2 11Z"/><path d="M13 7L21 15M21 7L13 15"/></svg>';
const pad=(at='frk')=>`<div class="frk" role="group" aria-label="Numbers">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button type="button" class="k${n}" data-${at}="${n}">${n}</button>`).join('')}<button type="button" class="kd" data-${at}="del" aria-label="Delete the last number">${DEL}</button></div>`;
const code=(k,go,hint)=>`<div class="frx" id="frx" role="status" aria-label="Numbers so far: ${D[k].split('').join(' ')||'none'}">${boxes(k)}</div>${go}<p id="olmsg" class="frh" data-c="frh" role="status">${hint}</p>`;
const go=(k,at,t)=>`<button type="button" class="stgo frgo" ${at}${D[k].length<N[k]?' disabled':''}>${t}</button>`;
const said=()=>OL.msg&&OL.msg.t?`<span class="${OL.msg.bad?'bad':'good'}">${hmEsc(OL.msg.t)}</span>`:FD.msg?`<span>${hmEsc(FD.msg)}</span>`:'';
function gameCode(){const k=olKeyGet();return`<section class="frc"><div>${k?`<button type="button" class="stgo" data-ol="rejoin">REJOIN<small>Your game ${hmEsc(String(k.c))} is still on</small></button>`:'<button type="button" class="stgo" data-ol="create">START A GAME<small>You get a code to send</small></button>'}
 <h2>Got a code? Type it here</h2>${code('c',go('c','data-ol="join"','JOIN'),said()||'No account needed. Friend games never count.')}</div>${pad()}</section>`}
function add(){const l=FD.look&&FD.look.code===D.a?FD.look:null,w=FD.out.length?` Waiting for ${FD.out.map(q=>hmEsc(q.n)).join(', ')} to accept.`:'';
 return`<section class="frc"><div><h2>Type your friend's code</h2>${code('a',go('a','data-fd="add"','SEND REQUEST'),said()||(l?`This is <b>${hmEsc(l.n)}</b>.`:'Or tap SHARE and send your own code. It works both ways.'+w))}</div>${pad()}</section>`}
/* a key of the pad: only the boxes, the button and the line change */
function key(k){const t=WL.tab;if(!N[t]||FD.busy&&t==='a')return;D[t]=k==='del'?D[t].slice(0,-1):(D[t]+String(k).replace(/\D/g,'')).slice(0,N[t]);OL.msg=null;FD.msg='';FD.look=null;const b=$('frx');if(!b)return;b.innerHTML=boxes(t);b.setAttribute('aria-label','Numbers so far: '+(D[t].split('').join(' ')||'none'));
 const g=document.querySelector('#fd .frgo');if(g)g.disabled=D[t].length<N[t];const m=$('olmsg');if(m&&m.querySelector('.bad,.good'))m.textContent=''}
/* ----- the list ----- */
function wait(){const L=fdInvList().map(v=>[v.n,'wants to play','JOIN',`data-fd="join" data-room="${hmEsc(v.room)}" data-id="${hmEsc(v.id)}"`,`data-fd="nope" data-id="${hmEsc(v.id)}"`]).concat((FD.reqs||[]).map(q=>[q.n,'wants to be your friend','ACCEPT',`data-fd="acc" data-u="${hmEsc(q.uid)}"`,`data-fd="dec" data-u="${hmEsc(q.uid)}"`]));if(!L.length)return'';const v=L[0];
 return`<div class="frw" role="status"><p><b>${hmEsc(v[0])}</b> ${v[1]}${L.length>1?` <small>1 of ${L.length}</small>`:''}</p><button type="button" class="frb y" ${v[3]}>${v[2]}</button><button type="button" class="frb n" ${v[4]}>NO</button></div>`}
const line=()=>{const s=said();return`<p id="olmsg" class="frh" data-c="frh" role="status">${s}</p>`};
function friendsL(){const L=FD.list||[];return`${wait()}${line()}<div class="frs"><ol class="frg">${L.map(fdRow).join('')}</ol>${FD.out.length?`<p class="frh">Waiting for ${FD.out.map(q=>hmEsc(q.n)).join(', ')} to accept.</p>`:''}</div>`}
/* ----- the pages ----- */
const stage=(t,v,name,h,top)=>`<div class="sts">${MTE.stand(t.c)}<div class="stm">${MTE.man(t,v,300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}${name?`<b id="frnm">${hmEsc(name)}</b>`:''}</div>${top||''}<div class="str">${h}</div><div class="frhm">${HOMEB}</div></div>`;
function nickPage(){const t=MTE.look('rk'),re=FD.st!=='nick',n=re&&FD.me?FD.me.nick:'';
 return stage(t,'b',n||t.n,`<section><h2>${re?'A new nickname':'What do we call you?'}</h2><div class="frni"><input id="fdnk" aria-label="Nickname" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${hmEsc(n)}" placeholder="NICKNAME"><button type="button" class="stgo" data-fd="nk">SAVE</button></div><p class="frh${FD.msg?' bad':''}" role="status">${hmEsc(FD.msg||'3 to 12 letters, numbers and spaces')}</p></section>
 <section><p class="frh">Your friends see this name and your rank.<br><b>They never see your e-mail.</b></p>${re||FD.bk?'<button type="button" class="frlk" data-fd="nk0">Keep it as it is</button>':'<button type="button" class="frlk" data-wl="tab" data-v="c">Just play with a game code</button>'}</section>`)}
function netPage(){const q=CQ.shut('r');return stage(MTE.look('rk'),'b','',`<section><h2>${q?'Friends are resting':'No internet right now'}</h2><p class="frh">${q?CQ.TXT:"Your friends come back when you're online."}</p><div class="fr2"><button type="button" class="stgo" data-fd="retry">TRY AGAIN</button><button type="button" class="stgo b" data-fd="qp">PLAY SCRIMMAGE</button></div></section>`)}
fdHtml=function(){const st=FD.st,signed=!!acEmail()&&st!=='out';if(!signed)WL.tab='c';const k=WL.tab,tab=(v,t)=>`<button type="button" class="frt${k===v?' on':''}" data-wl="tab" data-v="${v}" aria-pressed="${k===v}">${t}</button>`;
 if(signed&&(FD.nick||st==='nick'&&(k==='f'||k==='a')))return nickPage();if(signed&&st==='net'&&k!=='c')return netPage();
 const body=!signed||k==='c'?gameCode():st==='soon'?'<section class="frn"><h2>Friends are coming soon</h2><p>Your rank is kept on this phone.</p></section>':!FD.list&&st!=='nick'?'<section class="frn"><p>Loading...</p></section>':k==='w'?wlHtml():k==='a'?add():friendsL();
 return`<div class="frp">${left()}<div class="frq"><header>${signed?tab('f','FRIENDS')+tab('w','WORLD')+'<span></span>'+tab('a','+ ADD')+tab('c','GAME CODE'):'<h1>PLAY A FRIEND</h1><span></span>'}${HOMEB}</header>${body}</div></div>`};
/* ----- opening ----- */
const open=(tab,msg)=>fdOpen(msg,tab);
function codeP(c){D.c=String(c||'').replace(/\D/g,'').slice(0,5);const m=OL.msg;const p=open('c');if(m){OL.msg=m;fdDraw()}return p}
const live=()=>fdOvOn('fd')&&N[WL.tab]&&$('frx');
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-frk]');if(b)key(b.dataset.frk)}catch(x){quiet('fdl:click',x)}});
addEventListener('keydown',e=>{try{if(!live()||e.ctrlKey||e.metaKey||e.altKey)return;if(/^[0-9]$/.test(e.key)||e.key==='Backspace'){e.preventDefault();e.stopPropagation();key(e.key==='Backspace'?'del':e.key)}
 else if(e.key==='Enter'&&!e.repeat&&(!document.activeElement||!document.activeElement.matches('button'))){const g=document.querySelector('#fd .frgo');if(g&&!g.disabled){e.preventDefault();e.stopPropagation();g.click()}}}catch(x){quiet('fdl:keydown',x)}},true);
addEventListener('paste',e=>{try{if(!live())return;const t=(e.clipboardData||{getData:()=>''}).getData('text'),m=String(t).match(WL.tab==='c'?/(?:^|\D)([1-9]\d{4})(?!\d)/:/(?:^|\D)([1-9]\d{2} ?\d{3})(?!\d)/);if(m){e.preventDefault();D[WL.tab]='';key(m[1])}}catch(x){quiet('fdl:paste',x)}});
document.addEventListener('input',e=>{try{if(e.target.id==='fdnk'){const b=$('frnm');if(b)b.textContent=e.target.value.toUpperCase().trim()||MTE.look('rk').n;FD.msg='';const m=document.querySelector('#fd .frh.bad');if(m){m.className='frh';m.textContent='3 to 12 letters, numbers and spaces'}}}catch(x){quiet('fdl:input',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{FRP})}catch(e){quiet('fdl:start',e)}});
return{pad,boxes:boxesOf,open,code:codeP,key,row,rank,typed:()=>D[WL.tab]||'',set:(k,v)=>{D[k]=v}}})();
