/* ---------- v5.93 (#604, #606, #602): HOW A THROW IS MADE ----------
   The rules are the pack's (PPNEW.touch, the controller's schemes); here is what the game tells it and what it shows for it. One name: THR.
     THR.has(n)     the play pack is n or newer (before it is loaded: the last one this phone loaded; none yet = yes, the first download is the newest)
     THR.ctx()      for n3.js n3Ctx: starts (PULL has no SNAP button: the circled man starts the play), called, walk, bulletOk (BULLET may be used), padWay (BULLET OR LOB)
     THR.starts()   no SNAP button now       THR.bul()  BULLET can be pressed now       THR.way()  THE GAME PICKS and the three others
     THR.words(k)   HOW TO PLAY's and the first game's line for what is picked       THR.wayHtml()  the BULLET OR LOB page (ctrp.js)       THR.juke()  the QB jukes to a flick (pack 57) */
const THR=(()=>{
const PK0=0/*pack*/;   /* build.sh writes play3d/current.js's number here: before the pack is loaded, that is the one this phone will get */
const pk=()=>{if(typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.pack)return PPNEW.pack|0;try{const o=JSON.parse(lsGet(N3_CURK)||'null');return Math.max(PK0,o&&o.pack|0)}catch(e){return PK0}},has=n=>pk()>=n;
const pull=()=>n3Touch()&&n3Pass()==='PULL';
const starts=()=>{try{return has(56)&&pull()}catch(e){return false}},okBul=()=>{try{return has(56)&&pull()}catch(e){return false}};
/* BULLET stands in the corner while he can throw */
const bul=()=>{try{return okBul()&&n3Live()&&!N3.st.run&&!!N3.st.ball&&N3.st.ball.state==='held'}catch(e){return false}};
const WAYS=[['PICK','THE GAME PICKS','pick'],['HOLD','HOLD FOR A LOB','hold'],['SLIDE','SLIDE FOR A LOB','slide'],['HBUL','HOLD FOR A BULLET','holdbullet']];
const way=()=>{if(!has(56))return'HOLD';let v='HBUL';try{v=setGet('n3way')}catch(e){quiet('thr:way',e)}return WAYS.some(w=>w[0]===v)?v:'HBUL'}   /* v6.33 (#686, the owner: 'yes for hold=bullet'): what everyone starts with, so a tap is a normal throw, as with PULL */,
 wayN=()=>WAYS.find(w=>w[0]===way());
function ctx(){if(!has(56))return{};return{starts:starts(),called:G&&G.mode==='presnap'&&PEN.p?PEN.p.state:null,walk:n3Pre()&&n3Walk(),bulletOk:okBul(),...(has(57)&&pull()?{qbJuke:true}:{}),padWay:wayN()[2]}}
/* #609: PULL's look on the field (view L3D 1.71+; an older one ignores it): since v6.52 (#786, the owner) the round labels of BUTTONS, no boxes and no small numbers; the rush bar over the QB, the line of the pull */
function marks(m,st){if(!has(56)||!pull()||N3.pm)return;const b=st.ball&&st.ball.state,tp=N3.tp;if(tp&&b==='held'){if(tp.rush)m.rush=tp.rush;if(tp.marks&&tp.marks.drag)m.drag=tp.marks.drag}}
/* a tap on the BULLET button; the pack puts it back when the play ends */
function press(){try{if(bul()&&N3.T&&N3.T.bullet){N3.T.bullet();return true}}catch(e){quiet('thr:press',e)}return false}
const isBul=()=>!!(N3.tp&&N3.tp.bullet);
const words=k=>k==='snap'?(starts()?'st.c1pull':has(76)?'st.c1x':'st.c1'):k==='btn'?{PICK:'st.c2pick',HOLD:'st.c2buttons',SLIDE:'st.c2slide',HBUL:'st.c2hbul'}[way()]:k==='hsnap'?(starts()?'st.snappull':'st.snap'):{PICK:'st.btnpick',HOLD:'st.buttons',SLIDE:'st.btnslide',HBUL:'st.btnhbul'}[way()];
/* the small pictures: the same colours in every theme, they are the field's */
const SK={a:'fill="none" stroke="#fff" stroke-width="4"',f:'fill="#fff"',h:'fill="none" stroke="#fff" stroke-width="3"',g:'fill="none" stroke="#ffd400" stroke-width="3"',d:'fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"',m:'fill="#fff" stroke="#0b0b12" stroke-width="2"',kX:'fill="#4ea3ff" stroke="#101828" stroke-width="2"',kY:'fill="#ffd400" stroke="#101828" stroke-width="2"',kA:'fill="#4ee08a" stroke="#101828" stroke-width="2"'};
const pic=(w,h,l,s,x)=>`<svg${x?` class="${x}"`:''} viewBox="0 0 ${w} ${h}" role="img" aria-label="${l}"><rect width="${w}" height="${h}" fill="#2f8a3a"/>${s.replace(/class="(\w+)"/g,(m,k)=>SK[k]||m).replace(/<text /g,'<text font-size="14" font-weight="800" fill="#111" ')}</svg>`;
/* the page */
const sv=(b,l)=>{const u=l==='Slide up',y=u?29:22;return pic(76,44,l,`<circle cx="38" cy="${y}" r="${u?12:14}" class="kX"/>${u?'<path d="M38 22V8" class="a"/><path d="M38 1L46 11H30Z" class="f"/>':'<text x="38" y="27" text-anchor="middle">X</text>'}${l==='Hold'?'<circle cx="38" cy="22" r="19" class="h"/>':''}`)+`<span><b>${l}</b> ${b}</span>`};
const PG={PICK:[['Tap','short: bullet'],['Tap','deep: lob'],'The easiest: one tap for every throw.'],HOLD:[['Tap','bullet'],['Hold','lob'],'You decide. A lob takes a short hold.'],SLIDE:[['Tap','bullet'],['Slide up','lob'],'You decide, and nothing waits on a hold.'],HBUL:[['Tap','normal'],['Hold','bullet'],'Like PULL: a normal throw, and a bullet when you want one.']};
const pickB=(on,at,n)=>`<button type="button" class="btn ${on?'sel':'alt'}" ${at} aria-pressed="${!!on}" aria-label="${n}: ${on?'picked':'choose'}">${on?'PICKED':'CHOOSE'}</button>`;
const wayHtml=()=>`<div class="ctg ct2">${WAYS.map(([k,n])=>{const p=PG[k],on=way()===k;return`<section class="ctk${on?' on':''}"><div class="cth"><h2>${n}</h2>${pickB(on,`data-thr="w:${k}"`,n)}</div><div class="ctw">${p.slice(0,2).map(x=>`<div>${sv(x[1],x[0])}</div>`).join('')}</div><p>${p[2]}</p></section>`}).join('')}</div>`;
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-thr]');if(!b)return;const[k,v]=b.dataset.thr.split(':');if(k==='w')setSet('n3way',v);else if(k==='p')setSet('n3pass',v);else if(k==='h')setSet('n3throw',v);
 try{CTRP.redraw(`[data-thr="${k}:${v}"]`)}catch(x){quiet('thr:click',x)}try{styRedraw()}catch(x){quiet('thr:click',x)}}catch(x){quiet('thr:click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{THR})}catch(e){quiet('thr:start',e)}});
return{has,ctx,marks,starts,bul,okBul,press,isBul,way,wayN,words,wayHtml,pickB,pic,juke:()=>has(57)}})();

/* v6.71 (#835): on a PC PLAY CALL lay on the circle where he will throw when he rolls to its side (N3.st.qbPath). Looked at before the snap only; the button's right edge stays where it is */
{const cbNarrow=()=>{try{const b=$('bPlay');if(!b)return;let on=false;const st=N3.st,q=n3Game()&&G&&G.mode==='presnap'&&n3Pre()&&N3.v&&N3.v.project&&st&&st.qbPath&&st.qbPath.pts;
  if(q&&q.length&&b.classList.contains('cp')&&!b.hidden){const e=q[q.length-1],r=N3.ov.getBoundingClientRect(),k=r.width/N3.ov.width,P=[N3.v.project(e.x,e.y-1.9,0),N3.v.project(e.x,e.y+3.8,0)],B=b.getBoundingClientRect(),X=P.map(p=>r.left+p.x*k),y=r.top+P[0].y*r.height/N3.ov.height,l=B.right-150*(B.width/(b.classList.contains('cpn')?80:150));
   on=B.width>0&&Math.max(...X)>l&&Math.min(...X)<B.right&&y>B.top-30&&y<B.bottom+20}
  if(b.classList.contains('cpn')!==on)b.classList.toggle('cpn',on)}catch(e){quiet('thr:cbNarrow',e)}};
setInterval(cbNarrow,150)}
