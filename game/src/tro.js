/* ---------- v6.16 (#625) THE TROPHY ROOM ----------
   By Art's approved pictures (trophy-room, 103 to 107). One page with a case for each thing worth keeping: SEASONS (the best rank of every season), LEAGUE TITLES, RECORDS, RINGS (KNOCKOUT's, ko.js and ring.js; this page is its MY RINGS), and NEXT UP, the closest prize he doesn't have.
   Each case opens its own page. Opened from RANKED (TROPHIES); BACK goes where he came from.
   TITLES: a league counts its own (S.champs, L.hist), and goes away with them when it is deleted. So a small list stays on the phone, pixelPigskin.titles = {v:1, L:[[league id, league, team, season or 0], ...], K:{league id: its online id}}: written when this page opens and before a league is deleted (p1.js delSlot). With an account they go along, rings too (trc.js, v6.19).
   One name: TRO.
     TRO.open(ret)  ret = what BACK does      TRO.note(id)  keep the titles of a league (no id: of all)      TRO.titles()  the list      TRO.best()  {season: best rank}      TRO.rings(ret)  the RINGS page alone      TRO.seasons(o)  the SEASONS page of somebody, o = {sb, back}      TRO.friend(o)  his trophies: seasons, rings, titles, o = {nick, sb, rings, titles, back}      TRO.save(L), TRO.online()  for trc.js ---------- */
const TRO=(()=>{
const D={v:'',pg:0,ret:null,who:null,own:false},KEY='pixelPigskin.titles',up=s=>hmEsc(String(s||'').toUpperCase()),pl=(n,w)=>n+' '+w+(n===1?'':'s');
const CUP=SOV.cup;
/* ----- the titles ----- */
function read(){try{const o=JSON.parse(lsGet(KEY)||'null');return o&&o.v===1?o:{}}catch(e){return{}}}
const titles=()=>{const L=read().L;return Array.isArray(L)?L.filter(x=>Array.isArray(x)&&x.length===4):[]},online=()=>{const K=read().K;return K&&typeof K==='object'?K:{}};
const save=(L,K)=>lsSet(KEY,JSON.stringify({v:1,L:L.slice(-300),K:K||online()}));
function won(e){const s=S&&!S.sbx&&S.id===e.id?S:loadSlot(e.id);if(!s)return[];const o=wonRows(e,s);o.lg=s.lnk&&s.lnk.lg||'';return o}
function wonRows(e,s){const L=s.lg||(s.std?stdView(s):null),me=L?L.me:-1,n=s.champs|0,h=L&&Array.isArray(L.hist)?L.hist.filter(x=>x&&(x.ch!=null?x.ch:x.id)===me).map(x=>x.s|0):[];
 const o=[...new Set(h)].slice(-n);if(s.over==='champ'&&!o.includes(s.season|0)&&o.length<n)o.push(s.season|0);while(o.length<n)o.unshift(0);return o.map(q=>[e.id,L?L.name:'CLASSIC',s.name,q])}
function trNote(id){try{let T=titles(),ch=false;const K=online();for(const e of rdIdx()){if(id!=null&&e.id!==id||!(e.champs>0||S&&S.id===e.id&&S.champs>0))continue;const w=won(e);if(w.lg&&K[e.id]!==w.lg){K[e.id]=w.lg;ch=true}const old=T.filter(x=>x[0]===e.id||w.lg&&x[0]===w.lg);if(w.length<old.length||JSON.stringify(w)===JSON.stringify(old))continue;T=T.filter(x=>!old.includes(x)).concat(w);ch=true}
  if(ch)save(T,K)}catch(e){quiet('tro:note',e)}}
/* one line per league: {l, t, n, s: the seasons} */
function trLeagues(){const M=new Map();for(const[i,l,t,s]of D.who?D.who.titles||[]:titles()){const o=M.get(i)||{l,t,n:0,s:[]};o.n++;o.t=t;if(s>0)o.s.push(s);M.set(i,o)}return[...M.values()].sort((a,b)=>b.n-a.n)}
/* ----- the seasons ----- */
function best(){const b={};try{const st=rkLoad(),i=seaIx();for(const s in st.sb||{})b[s]=st.sb[s];if(i>=0&&st.r!=null&&b[i]==null&&st.sn===i&&st.hist&&st.hist.some(g=>g&&!g.ff)&&i===0)b[i]=rkRankIx(st.r)}catch(e){quiet('tro:best',e)}return b}
const redraw=()=>{if(scrOvOn('tro'))trDraw()},emb=(i,k,px)=>seaHas(i,ok=>{if(ok)redraw()})?seaImg(i,k,'troe'):rkBadgeK(k+1,px||74,{label:false}),rank=k=>RK_RANKS[k][0];
/* newest first; before his first emblem nothing is listed */
function trList(b){const now=seaIx(),ks=Object.keys(b).map(Number).filter(n=>n<=now),f=ks.length?Math.min(...ks):now,o=[];for(let i=now;i>=Math.max(0,f);i--)o.push({i,k:b[i]==null?-1:b[i],now:i===now});return o}
const top=b=>{let k=-1,s=0;for(const i in b)if(b[i]>k){k=b[i];s=+i+1}return k<0?null:{k,s}},SHADE=seasons=>`<svg viewBox="0 0 200 140" aria-hidden="true"><path d="M100 14L148 28V72C148 100 126 116 100 128C74 116 52 100 52 72V28Z"/></svg>`;
function seasonsPg(){const b=D.who?D.who.sb:best(),L=trList(b),l=seaLeft(),t=top(b),N=Math.max(1,Math.ceil(L.length/10)),nm=i=>{const n=seaFull(i).split(' · ')[1];return`Season ${i+1}${n?', '+n:''}`};D.pg=Math.max(0,Math.min(D.pg,N-1));
 if(L.length<=2)return head('SEASONS','')+`<div class="trob${L.length===1?' one':''}">${L.slice().reverse().map(x=>`<section class="${x.now?'now':''}">${x.k<0?`<div class="tros">${SHADE()}</div>`:emb(x.i,x.k,150)}<h2>${x.k<0?(x.now?'No emblem yet':'No emblem'):rank(x.k)+(x.now?' so far':'')}</h2><b>${hmEsc(nm(x.i))}</b>${x.now?`<p>${x.k<0?'Finish one ranked game':l?l.t.replace(' left','')+' to make it better':''}</p>`:''}</section>`).join('')||'<section><h2>No seasons yet</h2><p>They come with the internet.</p></section>'}</div>`;
 return head('SEASONS',(t?`<em>Best: ${rank(t.k)}, season ${t.s}</em>`:''),N>1?`<button type="button" class="kbt troa" data-tro="pg:-1" aria-label="Newer"${D.pg?'':' disabled'}><i></i></button><b class="tron">${D.pg+1} of ${N}</b><button type="button" class="kbt troa r" data-tro="pg:1" aria-label="Older"${D.pg<N-1?'':' disabled'}><i></i></button>`:'')
  +`<div class="trog">${L.slice(D.pg*10,D.pg*10+10).map(x=>`<section class="${x.now?'now':''}">${x.k<0?'<p>No ranked game</p>':emb(x.i,x.k,64)}<b>${x.k<0?`SEASON ${x.i+1}`:rank(x.k)}</b><small>${x.now?'NOW'+(l?', '+l.t:''):x.k<0?'No emblem':'Season '+(x.i+1)}</small></section>`).join('')}</div>`}
/* ----- the league titles ----- */
function titlesPg(){const L=trLeagues(),n=L.reduce((a,x)=>a+x.n,0),N=Math.max(1,Math.ceil(L.length/3)),say=s=>{s=s.slice().sort((a,b)=>a-b);return s.length?(s.length===1?'Season ':'Seasons ')+(s.length>5?s.slice(-5):s).join(', ').replace(/, (\d+)$/,' and $1'):''};D.pg=Math.max(0,Math.min(D.pg,N-1));
 return head('LEAGUE TITLES',`<em>${pl(n,'title')}</em>`,N>1?`<button type="button" class="kbt troa" data-tro="pg:-1" aria-label="Before"${D.pg?'':' disabled'}><i></i></button><b class="tron">${D.pg+1} of ${N}</b><button type="button" class="kbt troa r" data-tro="pg:1" aria-label="More"${D.pg<N-1?'':' disabled'}><i></i></button>`:'')
  +(L.length?`<div class="trol">${L.slice(D.pg*3,D.pg*3+3).map(x=>`<section><div class="troc c${Math.min(3,x.n)}">${CUP.repeat(Math.min(3,x.n))}</div><h2>${x.n}</h2><b>${up(x.t)}</b><b>${up(x.l)}</b><p>${say(x.s)}</p></section>`).join('')}</div>`:`<div class="trob one"><section><div class="tros">${CUP}</div><h2>No title yet</h2>${D.who?'':"<p>Win the last game of a league's playoffs.</p>"}</section></div>`)}
/* ----- the rings ----- */
const FAR=['Not played yet','One win','Two wins','A semifinal','A final'];
const ringRows=()=>D.who?D.who.rings||KO.rings().map(()=>({n:0,step:0,tries:0,best:0})):KO.rings();
function ringsPg(){const R=ringRows(),n=R.reduce((a,r)=>a+r.n,0),t=R.reduce((a,r)=>a+r.tries,0);
 return head(D.own?'MY RINGS':'RINGS',`<em>${t?`${pl(n,'title')} in ${t} tr${t===1?'y':'ies'}`:D.who?'No ring yet':'Win a KNOCKOUT, get a ring'}</em>`)+`<div class="trog trori">${R.map((r,k)=>`<section class="${r.n?'':'none'}">${r.n?PPRINGS.ring(k,r.n,92):PPRINGS.none(k,92)}<b>${rank(k)}</b><small>${r.n?pl(r.n,'title'):r.tries&&!r.best?'Out in round one':FAR[r.best]||''}</small></section>`).join('')}</div><p class="trorl"><b>More titles at one rank:</b><span>3, diamonds around the stone</span><span>5, diamonds on the sides</span><span>10, a crown</span></p>`}
/* ----- the records ----- */
function recs(){const s=rkcInit(rkLoad()),c=rksGet(),b=s.bw,p=rkPeak(),d=dlLoad().bs|0,r=(v,l,m)=>v?[v,l,m]:['',l,''];
 return[r(p==null?'':p,'Best rating',p==null?'':rank(rkRankIx(p))),r(b?'+'+(b.me-b.op):'','Biggest win',b?b.me+' to '+b.op:''),r(s.bs|0,'Wins in a row','Ranked'),r(d,'Days in a row','DAILY'),r(c.bp|0,'Most points','One ranked game'),r(c.lp|0,'Longest pass','Yards'),r(c.lr|0,'Longest run','Yards')]}
const recsPg=()=>head('RECORDS','')+`<div class="tror">${recs().map(x=>`<section class="${x[0]?'':'no'}">${x[0]?`<h2>${x[0]}</h2>`:'<h2>-</h2>'}<b>${x[1]}</b><small>${x[2]||'Not yet'}</small></section>`).join('')}</div>`;
/* ----- the room ----- */
/* the closest prize he doesn't have: this season's emblem, then the next rank's, then a first title. {pic, t, p, bar, b: button} */
function next(){const st=rkLoad(),i=seaIx(),b=best(),r=st.r;
 if(i>=0&&b[i]==null)return{pic:emb(i,r==null?1:rkRankIx(r),44),t:Object.keys(b).length?"This season's emblem":'Your first emblem',p:"Finish one ranked game. This season's emblem is yours.",b:['PLAY RANKED','rk']};
 if(r==null)return{pic:rkBadgeK(1,44,{label:false}),t:'Your first rank',p:'One ranked game decides where you start.',b:['PLAY RANKED','rk']};
 {const q=rkRankIx(r),n=KO.rings()[q].n,to=[1,3,5,10].find(x=>x>n);if(!n&&!Object.keys(b).some(x=>+x<i))return{pic:PPRINGS.ring(q,1,44),t:'Your first ring',p:'Win a KNOCKOUT: five games, one loss ends it.',b:['KNOCKOUT','ko']};if(to&&to-n<=2)return{pic:PPRINGS.ring(q,to,44),t:`The ${rank(q)} ${to===10?'crown':to===5?'side diamonds':to===3?'diamonds':'ring'}`,p:`${pl(to-n,'more KNOCKOUT title')} at ${rank(q)}`,bar:Math.round(n/to*100),b:['KNOCKOUT','ko']}}
 const k=Math.max(rkRankIx(r),i>=0?b[i]:0);if(k<9){const n=(k+2)*100-r;return{pic:i>=0?emb(i,k+1,44):rkBadgeK(k+2,44,{label:false}),t:(i>=0?'The '+rank(k+1)+' emblem':rank(k+1)),p:pl(n,'more point')+' in RANKED',bar:Math.max(0,Math.min(100,100-n)),b:['RANKED','rk']}}
 if(!titles().length)return{pic:CUP,t:'Your first league title',p:"Win the last game of a league's playoffs.",b:['LEAGUES','lg']};return null}
function room(){const w=D.who,b=w?w.sb||{}:best(),L=trList(b).filter(x=>x.k>=0).slice(0,3),t=top(b),T=trLeagues(),n=T.reduce((a,x)=>a+x.n,0),R=w?[]:recs(),got=R.slice(0,3),x=w?null:next(),RR=ringRows(),sh=(h,c)=>`<div class="trosh${c?' '+c:''}">${h}</div>`,kase=(k,h,l,s)=>`<button type="button" class="tro1 ${k}" data-tro="go:${k}">${h}<span><b>${l}</b><em>${s}</em></span></button>`;
 return head(w?hmEsc(w.nick)+"'S TROPHIES":'TROPHY ROOM','')+`<div class="troom${w?' w3':''}">${kase('sea',L.length?sh(L.map(x=>emb(x.i,x.k,60)).join('')):sh(SHADE().repeat(3),'no'),'SEASONS',L.length&&t?'Best: '+rank(t.k):w?'No emblem yet':'Play one ranked game')}${kase('ri',(z=>z.length?sh(z.slice(0,4).map(([k,r])=>PPRINGS.ring(k,r.n,60)).join('')):sh([0,1,2,3].map(k=>PPRINGS.none(k,60)).join('')))(RR.map((r,k)=>[k,r]).filter(x=>x[1].n).reverse()),'RINGS',(q=>q?pl(q,'title'):w?'No ring yet':'Win a KNOCKOUT')(RR.reduce((a,r)=>a+r.n,0)))}${kase('lg',n?sh(CUP.repeat(Math.min(3,n))):sh(CUP.repeat(3),'no'),'LEAGUE TITLES',n?`${n} in ${pl(T.length,'league')}`:w?'No title yet':'Win a league')}${w?'':kase('rec',sh(got.map((r,i)=>r[0]?`<i><b>${r[0]}</b>${['rating','biggest win','wins in a row'][i]}</i>`:'<i class="no"></i>').join('')),'RECORDS',R.some(r=>r[0])?'All your bests':'Win a ranked game')}</div>
 ${x?`<footer class="tronx"><span class="tronp" aria-hidden="true">${x.pic}</span><p><b><em>NEXT UP</em> ${x.t}</b><small>${x.p}</small></p>${x.bar!=null?`<u><i style="width:${x.bar}%"></i></u>`:''}<button type="button" class="stgo" data-tro="to:${x.b[1]}">${x.b[0]}</button></footer>`:''}`}
const head=(t,sub,r)=>`<header class="rkh"><button type="button" class="kbt rkbk" data-tro="back"><i aria-hidden="true"></i>BACK</button><h1>${t}</h1>${sub||''}<span></span>${r||''}<button type="button" class="kbt y" data-tro="home">HOME</button></header>`;
function trDraw(sel){const e=scrOvMake('tro');e.innerHTML=`<div class="rkpg tro">${D.v==='sea'?seasonsPg():D.v==='lg'?titlesPg():D.v==='rec'?recsPg():D.v==='ri'?ringsPg():room()}</div>`;const f=sel&&e.querySelector(sel);if(f&&!f.disabled)try{f.focus({preventScroll:true})}catch(x){/*fine: focus*/}return e}
function trPage(v,sel){D.v=v;D.pg=0;trDraw(sel||'.rkbk');$('tro').scrollTop=0}
function trShut(){scrOvHide('tro',true);D.who=null;D.own=false}
function rings(ret){D.own=true;D.who=null;D.ret=ret||null;scrOvMake('tro');scrOvShow('tro');trPage('ri')}
function friend(o){D.who=o;D.own=false;D.ret=o.back||null;scrOvMake('tro');scrOvShow('tro');trPage('')}
function trOpen(ret){trNote();TRC.soon();D.ret=ret||null;D.who=null;D.own=false;D.v='';scrOvMake('tro');scrOvShow('tro');trPage('')}
function seasons(o){D.who=Object.assign({one:1},o);D.ret=o.back||null;scrOvMake('tro');scrOvShow('tro');trPage('sea')}
function trBack(){if(D.v&&!D.own&&!(D.who&&D.who.one)){const v=D.v;trPage('',`[data-tro="go:${v}"]`);return}const r=D.ret;trShut();if(r)r()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-tro]');if(!b||b.disabled)return;const[a,v]=b.dataset.tro.split(':');
 if(a==='open')trOpen(null);else if(a==='back')trBack();else if(a==='home'){trShut();if(G&&G.ko)KOP.land('');scrOvHide('rk');scrOvHide('dl');openHome()}else if(a==='go')trPage(v);else if(a==='pg'){D.pg+=+v;trDraw(`[data-tro="${b.dataset.tro}"]`)}
 else if(a==='to'){trShut();if(v==='rk')rkOpen();else if(v==='ko'){scrOvHide('rk');dlOpen('','k')}else{scrOvHide('rk');hmOpen('lg')}}}catch(x){quiet('tro:click',x)}});
{const d0=delSlot;delSlot=function(id){trNote(id);return d0.apply(this,arguments)}}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{TRO})}catch(e){quiet('tro:start',e)}});
return{friend,save,online,rings,open:trOpen,note:trNote,titles,best,seasons,back:trBack,next,emb,list:trList,_d:D}})();
