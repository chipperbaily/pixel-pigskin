/* ---------- v6.06 (#617, clean-11 and clean-12; v5.96 #608) THE LEAGUE PAGES ----------
   By Art's approved pictures. STANDINGS: one conference at a time in a big league (its divisions, or its ten teams with the conference record), all of a small one; a green edge = in the playoffs if it ended today; MORE NUMBERS.
   RANKINGS, or TOP 25 where the league has a poll. SCHEDULE: his weeks as a road of helmets to the trophy, in as many rows as it needs, a tap on a week = that game, ALL SCORES = the whole week. PLAYOFFS: the bracket from left to right,
   the games the league itself says (it reseeds), the lines drawn between the boxes. The four-team bracket keeps its own page.
   Only reads the league (LG(), L.pv, L.po, L.poRes, S.std.res); nothing about a league changes here. The tabs and the conference stand in #sub (sh.js); opened from SEASON END the page draws its own row with BACK. One name: LGX.
     LGX.draw()  the page into #stand     LGX.rank(id)  a team's place in RANKINGS, 0 = none yet     LGX.tabs()  the tabs     LGX.bar()  what stands at the right of them     LGX.act(k)  an arrow there     LGX.brackets(L, cf)  the brackets as data ---------- */
const LGX=(()=>{
const D={more:false,wk:-1,cf:null,pp:null,all:false,to:null},wlt=r=>r.w+'-'+r.l+(r.t?'-'+r.t:''),shp=()=>S&&S.std&&S.std.shape||null;
const std=()=>S&&S.std&&S.std.res&&S.std.sch?S.std:null;
/* the last word of a team's name when no other team has it */
function short(L,id){if(!L.__sn){const c={},w=n=>String(n).split(' ').pop();L.teams.forEach(t=>c[w(t.name)]=(c[w(t.name)]|0)+1);Object.defineProperty(L,'__sn',{value:{c,w,k:L.teams.map(t=>t.name).join('|')},enumerable:false,configurable:true})}const q=L.__sn,n=L.teams[id].name;return q.c[q.w(n)]===1?q.w(n):n}
/* every game of a week: [[home, away, points, points] ...], points null = not played */
function games(L,w){const sl=std(),g=L.sched[w]||[];if(sl){const m={};for(const x of sl.res)if(x.wk===w)m[x.h+'-'+x.a]=x.sc;return g.map(([a,b])=>{const s=m[a+'-'+b]||(m[b+'-'+a]?m[b+'-'+a].slice().reverse():null);return[a,b,s?s[0]:null,s?s[1]:null]})}
 const sc=L.scores&&L.scores.w===w+1?L.scores.games:null,me=L.me,r=(L.res||[])[w];
 return g.map(([a,b])=>{const x=sc&&sc.find(q=>q[0]===a&&q[1]===b||q[0]===b&&q[1]===a);if(x)return x[0]===a?[a,b,x[2],x[3]]:[a,b,x[3],x[2]];if(r&&(a===me||b===me)){const[p,q]=r.slice(2).split('-').map(Number);return a===me?[a,b,p,q]:[a,b,q,p]}return[a,b,null,null]})}
/* RANKINGS: the league's own poll when it has one, else by record, then points; before = the same a week earlier */
function ranks(L){const Q=L.t25;if(Q&&Q.r&&Q.r.length)return{w:Q.w,r:Q.r,p:Q.p||[]};
 if(!L.rec.some(r=>r.w+r.l+r.t>0))return null;const ord=R=>L.teams.map((_,i)=>i).sort((a,b)=>{const p=x=>{const r=R[x],n=r.w+r.l+r.t;return n?(r.w+r.t/2)/n:0};return p(b)-p(a)||(R[b].pf-R[b].pa)-(R[a].pf-R[a].pa)||R[b].pf-R[a].pf||a-b}),now=L.rec.map(r=>({w:r.w|0,l:r.l|0,t:r.t|0,pf:r.pf|0,pa:r.pa|0}));
 const n=lgCfg(L).games,w=Math.min(S.phase==='reg'?S.week:n,n);let p=[];if(w>1){const q=now.map(r=>Object.assign({},r)),g=games(L,w-1);if(g.length&&g.every(x=>x[2]!=null)){for(const[a,b,x,y]of g){q[a].pf-=x;q[a].pa-=y;q[b].pf-=y;q[b].pa-=x;if(x>y){q[a].w--;q[b].l--}else if(x<y){q[b].w--;q[a].l--}else{q[a].t--;q[b].t--}}const X=std();p=X?STD.rank(Object.assign({},X,{res:X.res.filter(r=>r.wk!==w-1),teams:X.teams.map((t,i)=>Object.assign({},t,{rc:[q[i].w,q[i].l,q[i].t,q[i].pf,q[i].pa]}))}),0):ord(q)}}
 /* teams level on record and points: the league's own draw decides, as in the standings and the playoffs (before: more points, then the team number) */
 const SL=std(),r=SL?STD.rank(SL,0):ord(now);return{w,r,p}}
const rank=id=>{try{const q=ranks(LG());return q?q.r.indexOf(id)+1:0}catch(e){quiet('lgx:rank',e);return 0}};
/* the teams in the playoffs now, or if the season ended today; null = nothing to say yet */
function inPo(L){const P=L.po||L.pv;if(!P||!L.po&&!P.wk&&!(S.week>0))return null;const s=new Set([].concat(...(P.stage==='conf'?P.cs:P.seeds&&P.seeds.length?P.seeds:P.cs)||[]));return s.size?s:null}
/* ----- STANDINGS ----- */
const cr=cf=>{const sh=shp();return S.std?!!(sh&&!sh.dv&&sh.nc>1):cf.id==='COL'};   /* the conference record orders the standings */
/* the screens of the standings: [{n name, c conference, g [[name, ids, first place], ...]}]; a small league is one screen */
function confs(L,cf){const all=cf.nc<2||L.teams.length<=10,V=[];for(let c=0;c<cf.nc;c++){const g=[];for(let d=0;d<Math.max(1,cf.dv);d++){const ids=lgOrder(lgDivIds(c,d,cf));if(ids.length)g.push([cf.dv>1?(all&&cf.nc>1?L.conf[c]+' ':'')+L.div[d]:all&&cf.nc>1?L.conf[c]:'',ids,0])}V.push({n:L.conf[c],c,g})}
 const F=v=>{if(v.g.length===1&&v.g[0][1].length>5){const[n,ids]=v.g[0],h=Math.ceil(ids.length/2);v.g=[[n,ids.slice(0,h),0],['',ids.slice(h),h]]}return v};return all?[F({n:'',c:0,g:[].concat(...V.map(v=>v.g))})]:V.map(F)}
const at=(L,n)=>{if(D.cf==null)D.cf=L.teams[L.me].conf|0;return D.cf=((D.cf%n)+n)%n};
function standings(L,cf){
 const V=confs(L,cf),v=V[at(L,V.length)],po=inPo(L),q=ranks(L),C=cr(cf),M=D.more,mine=v.g.findIndex(g=>g[1].includes(L.me)),G=v.g.length===2&&mine===1&&v.g[1][2]===0?[v.g[1],v.g[0]]:v.g,rows=Math.max(...G.map(g=>g[1].length))*Math.ceil(G.length/2);
 const N0=!L.rec.some(r=>r&&(r.w||r.l||r.t)),two=C&&!M,head=M?`${C?'<span class="cc">CONF</span>':''}<span>FOR</span><span>VS</span><span>+/-</span>`:'';
 /* v6.38 (#695): the number is the place in this list; the league's own ranking (another rule) is on RANKINGS */
 const row=(id,i)=>{const r=L.rec[id],d=(r.pf||0)-(r.pa||0),k=q&&!N0?q.r.indexOf(id)+1:0;return`<div class="lgr${id===L.me?' me':''}${po&&po.has(id)?' in':''}"${id===L.me?' aria-current="true"':''}><i>${N0?'':i+1}</i>${MTE.hat(L.teams[id],46)}${two?`<p><b>${hmEsc(L.teams[id].name)}</b><small>${wlt(r)}${k&&k<=25?', number '+k+'<span class="ctry"> in the country</span>':''}</small></p><strong>${(r.cw||0)+'-'+(r.cl||0)}</strong>`:`<b>${hmEsc(M?short(L,id):L.teams[id].name)}</b><strong>${wlt(r)}</strong>${C?`<span class="cc">${(r.cw||0)+'-'+(r.cl||0)}</span>`:''}`}${M?`<span>${r.pf||0}</span><span>${r.pa||0}</span><span>${d>0?'+'+d:d}</span>`:''}</div>`};
 const b=L.po||L.pv,n=po?V.length>1&&b.seeds&&b.seeds.length===cf.nc?b.seeds[v.c].length:po.size:0,mk=L.po?'made':'make',top=!po?'':C?' The big number is the conference record.':V.length>1&&b.seeds&&b.seeds.length===cf.nc?` Top ${n} of this conference ${mk} it.`:` Top ${n} ${mk} it.`;
 return`<div class="lg2${rows>5?' ds':rows>4?' n5':''}${two?' tw':''}${M?' more':''}">${G.map(([n,ids,o])=>`<section aria-label="${hmEsc(n||v.n)}">${G.some(g=>g[0])||M?`<h3><b>${hmEsc(n)||'&nbsp;'}</b>${head}</h3>`:''}${ids.map((id,i)=>row(id,o+i)).join('')}</section>`).join('')}</div>
 <div class="lgf">${po?`<p class="lgin">In the playoffs${L.po?'':' today'}.${top}</p>`:`<p>${N0?'No games played yet.':C?'Ordered by conference record, the big number.':'Ordered by record.'}</p>`}<button type="button" class="lgb" data-st="more" aria-pressed="${M}">${M?'FEWER NUMBERS':'MORE NUMBERS'}</button></div>`}
/* ----- RANKINGS ----- */
const poll=L=>{const n=L.t25&&L.t25.r?L.t25.r.length:0;return n&&n<L.teams.length?n:0};
/* the place in a college's name, when only one team has it */
function place(L,id){const f=t=>t.name.split(' ').slice(0,-1).join(' ')||t.name,n=f(L.teams[id]);return L.teams.filter(t=>f(t)===n).length>1?L.teams[id].name:n}
/* TOP 25: all on one screen; his own team last when it isn't in */
function top25(L){const q=ranks(L),R=q.r,rows=Math.ceil((R.length+(R.includes(L.me)?0:2))/3),me=L.me,mv=(id,i)=>{if(!q.p.length)return'';const k=q.p.indexOf(id),d=k-i;return k<0?'<em class="u">NEW</em>':d>0?`<em class="u" aria-label="Up ${d}">&#9650;${d}</em>`:d<0?`<em class="d" aria-label="Down ${-d}">&#9660;${-d}</em>`:''};
 return`<div class="lgt" style="--r:${rows}">${R.map((id,i)=>`<div class="${id===me?'me':''}${i<3?' one':''}"><i>${i+1}</i>${MTE.hat(L.teams[id],36)}<b>${hmEsc(place(L,id))}</b>${mv(id,i)}<strong>${wlt(L.rec[id])}</strong></div>`).join('')}${R.includes(me)?'':`<div class="me my">${MTE.hat(L.teams[me],54)}<p><b>${hmEsc(place(L,me))}</b><small>${wlt(L.rec[me])}, not in yet</small></p></div>`}</div>`}
function rankings(L){if(poll(L))return top25(L);const q=ranks(L);if(!q)return'<p class="lgno">The rankings start after week 1.</p>';const h=Math.ceil(q.r.length/2),n=lgCfg(L).games;
 const mv=id=>{if(!q.p.length)return'';const k=q.p.indexOf(id),d=k-q.r.indexOf(id);return k<0?'<em class="u">NEW</em>':d>0?`<em class="u" aria-label="Up ${d}">&#9650; ${d}</em>`:d<0?`<em class="d" aria-label="Down ${-d}">&#9660; ${-d}</em>`:'<em>SAME</em>'};
 const row=(id,i)=>`<div class="lgk${id===L.me?' me':''}${i===0?' one':''}"><i>${i+1}</i>${MTE.hat(L.teams[id],54)}<p><b>${hmEsc(L.teams[id].name)}</b><small>${wlt(L.rec[id])}</small></p>${mv(id)}</div>`;
 return`<h3 class="lgh">${q.w?L.champ!=null?'FINAL RANKING':q.w>n?'AFTER CONFERENCE ROUND '+(q.w-n):'AFTER WEEK '+q.w:'PRESEASON'}</h3><div class="lgks">${[q.r.slice(0,h),q.r.slice(h)].map((a,j)=>`<div>${a.map((id,i)=>row(id,i+j*h)).join('')}</div>`).join('')}</div>${q.r.includes(L.me)?'':`<p class="lgno">Your team is not in it.</p>`}`}
/* ----- SCHEDULE ----- */
const side=(L,id,f)=>`<span class="${f?'r':''}">${MTE.hat(L.teams[id],42,f)}<b>${hmEsc(short(L,id))}</b></span>`;
const scores=L=>`<div class="lgg">${games(L,D.wk).map(([a,b,x,y])=>`<div class="${a===L.me||b===L.me?'me':''}">${side(L,a)}<strong>${x==null?'vs':x+' - '+y}</strong>${side(L,b,1)}</div>`).join('')}</div>`;
const boxOf=L=>{try{return bxRead(S.id,bxSea()).find(x=>x[1]===D.wk&&(bxMe()<0||x[2]===bxMe()||x[3]===bxMe()))}catch(e){quiet('lgx:box',e);return null}};
/* how many weeks stand in a row of the road (the trophy takes one more place) */
const per=n=>n<=8?n+1:innerWidth<innerHeight&&innerWidth<700?5:n<=17?Math.ceil((n+1)/2):9;
function schedule(L,cf){const me=L.me,n=L.sched.length,nx=S.phase==='reg'&&!S.over?S.week:-1;if(!(D.wk>=0&&D.wk<n))D.wk=nx>=0?nx:n-1;const wk=`WEEK ${D.wk+1}`;
 if(D.all)return`<div class="lgal"><h3 class="lgh">${wk}${D.wk===nx?': THIS WEEK':''}</h3><button type="button" class="lgb" data-st="all">BACK TO YOUR WEEKS</button></div>${scores(L)}`;
 const k=per(n),rows=Math.ceil((n+1)/k),cell=i=>{const r=Math.floor(i/k),c=i%k;return[r,r%2?k-1-c:c]};
 const pos=i=>{const[r,c]=cell(i);return`grid-row:${r+1};grid-column:${c+1}`},dir=i=>(i%k===k-1?' dn2':'')+(Math.floor(i/k)%2?' lf':'');
 const stop=w=>{const o=lgOpp(w,me),r=(L.res||[])[w],on=w===nx,lab=r?r:on?'NEXT':o<0?'OFF':lgHomeWk(w)?'HOME':'AWAY';return`<button type="button" style="${pos(w)}" class="lgs${dir(w)}${on?' nx':''}${w===D.wk?' on':''}${r?' dn':''}" data-st="w${w}" aria-pressed="${w===D.wk}" aria-label="Week ${w+1}, ${o<0?'off':hmEsc(L.teams[o].name)}, ${lab.toLowerCase()}"><small>WEEK ${w+1}</small><span>${o<0?'':MTE.hat(L.teams[o],62)}</span><em class="${r?r[0]==='W'?'w':r[0]==='L'?'l':'':on?'n':''}">${lab}</em></button>`};
 const road=`<div class="lgrd${rows>1?' two':''}" style="--n:${k}">${L.sched.map((_,w)=>stop(w)).join('')}<div class="lgtr" style="${pos(n)}">${cup}</div></div>`;
 if(rows<2)return road+`<h3 class="lgh">${wk}${D.wk===nx?': THIS WEEK':''}</h3>${scores(L)}`;
 const o=lgOpp(D.wk,me),r=(L.res||[])[D.wk],bx=r&&boxOf(L);
 return road+`<div class="lgwk"><div role="status">${o<0?`<p><b>${wk}</b><small>Your team is off this week.</small></p>`:`${MTE.hat(L.teams[o],54)}<p><b>${hmEsc(L.teams[o].name)}</b><small>Week ${D.wk+1}, ${r?({W:'you won',L:'you lost',T:'a tie'})[r[0]]+' '+r.slice(2):`${lgHomeWk(D.wk)?'at home':'away'}, they are ${wlt(L.rec[o])}`}</small></p>`}</div>${bx?'<button type="button" class="lgb" data-st="box">GAME STATS</button>':''}<button type="button" class="lgb on" data-st="all">ALL SCORES, ${wk}</button></div>`}
const cup='<svg class="lgcup" viewBox="0 0 64 70" role="img" aria-label="Trophy"><path d="M12 8H4v12c0 8 6 13 13 14M52 8h8v12c0 8-6 13-13 14" fill="none" stroke="#0b0b12" stroke-width="9"/><path d="M12 8H4v12c0 8 6 13 13 14M52 8h8v12c0 8-6 13-13 14" fill="none" stroke="#ffc324" stroke-width="5"/><path d="M12 3h40v24c0 12-8 19-15 21v8h8v9H19v-9h8v-8c-7-2-15-9-15-21z" fill="#ffc324" stroke="#0b0b12" stroke-width="2.5"/><path d="M18 8h5v20c0 5 2 9 4 11-6-3-9-8-9-14z" fill="#fff" opacity=".7"/></svg>';
/* ----- PLAYOFFS ----- */
function playoffs(L,cf){const P=L.po||L.pv,left=cf.games-S.week;
 if(!P||!L.po&&!P.wk&&!(S.week>0))return`<div class="lgp0">${cup}<p>The playoff picture starts after week 1.</p></div>`;
 const res=(r,a,b)=>{const q=(L.poRes||[]).find(x=>x.r===r),g=q&&q.games.find(x=>x[0]===a&&x[1]===b||x[0]===b&&x[1]===a);return g?g[0]===a?[g[2],g[3]]:[g[3],g[2]]:null};
 const note=L.po?'':`<p>If the season ended today.${left>0&&S.phase==='reg'?`<br>${left} week${left>1?'s':''} to go!`:''}</p>`,ch=L.champ!=null?`<p class="lgch"><b>${hmEsc(L.teams[L.champ].name)}</b><br>won it all!</p>`:'';
 const sd=P.seeds&&P.seeds.length===1&&!P.stage?P.seeds[0]:null;
 if(sd&&sd.length===4){   /* four teams: 1 and 4 at the left, 2 and 3 at the right */
  const A=res(0,sd[0],sd[3]),B=res(0,sd[1],sd[2]),w=(g,a,b)=>g?g[0]>g[1]?a:b:null,fa=w(A,sd[0],sd[3]),fb=w(B,sd[1],sd[2]),F=fa!=null&&fb!=null?res(1,fa,fb):null;
  const box=(i,g,k,f)=>{const id=sd[i],out=g&&g[k]<g[1-k];return`<div class="lgpt${id===L.me?' me':''}${out?' out':''}${f?' f':''}">${MTE.hat(L.teams[id],78,f)}<p><b>${hmEsc(L.teams[id].name)}</b><small>Seed ${i+1}, ${wlt(L.rec[id])}</small></p>${g?`<strong>${g[k]}</strong>`:''}</div>`};
  const fin=fa!=null&&fb!=null?`<p class="lgfi"><small>FINAL</small><b>${hmEsc(short(L,fa))} ${F?F[0]+' - '+F[1]:'vs'} ${hmEsc(short(L,fb))}</b></p>`:'';
  return`<div class="lgpo"><div>${box(0,A,0)}${box(3,A,1)}</div><i class="l" aria-hidden="true"></i><div class="lgpm">${cup}${ch||fin||note}${ch?fin:''}</div><i class="r" aria-hidden="true"></i><div>${box(1,B,0,1)}${box(2,B,1,1)}</div></div>${extra(L,sd)}`}
 const B=brackets(L,cf);if(B&&B.length)return bracketHtml(L,cf,B,ch,note);
 /* an old league without stored games: who is in, by seed */
 return`<div class="lg2">${(P.seeds||[]).slice(0,2).map((s,c)=>`<section><h3><b>${hmEsc(L.conf[c]||'')}</b></h3>${s.map((id,i)=>`<div class="lgr${id===L.me?' me':''}${(P.alive&&P.alive[c]||s).includes(id)?' in':''}"><i>${i+1}</i>${MTE.hat(L.teams[id],46)}<b>${hmEsc(L.teams[id].name)}</b><strong>${wlt(L.rec[id])}</strong></div>`).join('')}</section>`).join('')}</div><div class="lgf"><div class="lgfn">${ch||note}</div></div>`}
/* THE BRACKETS of a league with stored games: [{n name, c conference or -1, sd seeds, k [rounds: [slots]], nm [round names], end is the last round the league's final}]
   a slot = {t [two teams, null = not known], s [points] or null, w who went on, b a week off (never drawn), f [slot before for each side] }. The games are the ones the league has (it reseeds), the order is worked out from the last round back */
function brackets(L,cf){try{const SL=std(),P=L.po||L.pv;if(!SL||!P)return null;const nG=SL.sch.length,SH=shp(),rc=SH?(LGSTD.confRounds(SH)||0):0,total=SH?stdRoundsOf(SH):2;let nx=null;try{const n=L.po?STD.nextGames(SL):P.nx;if(n&&n.kind==='po')nx=n}catch(e){quiet('lgx:brackets',e)}
 const got=r=>{const g=SL.res.filter(x=>x.wk===nG+r).map(x=>({t:[x.h,x.a],s:x.sc.slice(0,2)}));return g.length?g:nx&&nx.round===r?(nx.pairs||[]).map(p=>({t:[p[0],p[1]],s:null})):[]},lg2=n=>{let k=0;while((1<<k)<n)k++;return k},ids=x=>x.t.filter(i=>i!=null);
 const classic=N=>{let o=[1];while(o.length<N){const m=o.length*2;o=o.flatMap(x=>[x,m+1-x])}return o};
 const one=(sd,r0,n,c)=>{const N=1<<lg2(sd.length),by=N-sd.length,nr=lg2(sd.length),R=[];if(nr<1)return null;
  for(let k=0;k<nr;k++){const cnt=N>>(k+1),sl=k?[]:sd.slice(0,by).map((id,i)=>({b:1,t:[id],w:id,rk:i+1}));for(const g of got(r0+k).filter(g=>g.t.every(i=>sd.includes(i))))sl.push({t:g.t,s:g.s,w:g.s?g.s[0]>g.s[1]?g.t[0]:g.t[1]:null,rk:Math.min(...g.t.map(i=>sd.indexOf(i)+1))});while(sl.length<cnt)sl.push({t:[null,null],s:null,w:null});R.push(sl.slice(0,cnt))}
  for(let k=nr-2;k>=0;k--){const nxt=R[k+1],place=new Array(R[k].length).fill(null),left=[];for(const x of R[k]){let ok=false;for(let j=0;j<nxt.length&&!ok;j++){const h=ids(x).find(i=>nxt[j].t.includes(i));if(h!=null){const p=2*j+nxt[j].t.indexOf(h);if(!place[p]){place[p]=x;ok=true}}}if(!ok)left.push(x)}
   if(!k){const co=classic(R[k].length);left.sort((a,b)=>co.indexOf(a.rk||99)-co.indexOf(b.rk||99))}for(let i=0;i<place.length;i++)if(!place[i])place[i]=left.shift();R[k]=place}
  for(let k=1;k<nr;k++)R[k].forEach((x,j)=>{const q=[R[k-1][2*j],R[k-1][2*j+1]];if(k===1&&x.t[0]==null&&x.t[1]==null)x.t=q.map(y=>y&&y.b?y.w:null);x.f=q.map(y=>y&&!y.b?R[k-1].filter(z=>!z.b).indexOf(y):-1)});
  return{n,c,sd,k:R.map(r=>r.filter(x=>!x.b)),nm:R.map((_,i)=>cf.rnd[r0+i]||'ROUND '+(r0+i+1)),end:r0+nr===total}};
 const o=[];if(P.stage&&P.cs)P.cs.forEach((sd,c)=>o.push(one(sd,0,L.conf[c]||'',c)));if(P.stage){if(P.stage==='nat')o.push(one(P.seeds[0],rc,'NATIONAL',-1))}else(P.seeds||[]).forEach((sd,c)=>o.push(one(sd,0,P.seeds.length>1?L.conf[c]:'',P.seeds.length>1?c:-1)));
 const B=o.filter(Boolean),last=got(total-1);B.fin=last[0]||null;B.third=SH&&SH.co&&last[1]||null;B.total=total;return B}catch(e){quiet('lgx:brackets',e);return null}}
/* which bracket is on: his conference's, or the one he turned to */
function whichB(L,B){if(B.length>1&&B.every(b=>b.c>=0))return at(L,B.length);if(D.pp==null){const i=B.findIndex(b=>b.c<0);D.pp=i>=0?i:Math.max(0,B.findIndex(b=>b.sd.includes(L.me)))}return D.pp=((D.pp%B.length)+B.length)%B.length}
function bracketHtml(L,cf,B,ch,note){const b=B[whichB(L,B)],me=L.me,R=b.end?b.k.slice(0,-1):b.k,F=B.fin,conf=!b.end&&B.every(x=>x.c>=0)&&!(shp()&&shp().pr)&&!(L.po||L.pv).stage;
 const wd=i=>L.teams[i].name.split(' ').pop(),nm=id=>b.sd.filter(i=>wd(i)===wd(id)).length>1?place(L,id):wd(id);
 const line=(x,i)=>{const id=x.t[i];if(id==null)return'<div class="lgbr no"><b>Winner</b></div>';return`<div class="lgbr${id===me?' me':''}${x.w!=null&&x.w!==id?' out':''}"><i>${b.sd.indexOf(id)+1||''}</i>${MTE.hat(L.teams[id],36)}<b>${hmEsc(nm(id))}</b>${x.s?`<strong>${x.s[i]}</strong>`:''}</div>`};
 const sec=(sl,k)=>`<section><h3><b>${hmEsc(b.nm[k])}</b></h3><div>${sl.map((x,j)=>`<div class="lgbx" data-b="${k}:${j}" data-f="${(x.f||[]).join()}">${line(x,0)}${line(x,1)}</div>`).join('')}</div></section>`;
 const f=F&&(b.end||conf)?`<p class="lgfi"><b>${hmEsc(short(L,F.t[0]))} ${F.s?F.s[0]+' - '+F.s[1]:'vs'} ${hmEsc(short(L,F.t[1]))}</b></p>`:'',t3=B.third?`<p>Third place: ${hmEsc(short(L,B.third.t[0]))} ${B.third.s?B.third.s[0]+' - '+B.third.s[1]:'vs'} ${hmEsc(short(L,B.third.t[1]))}</p>`:'';
 const oth=conf&&B.length===2?`<p>Against the ${hmEsc(B[1-B.indexOf(b)].n)} winner</p>`:'';
 const c=b.end||conf?`<section class="lgbc"><h3><b>${hmEsc(cf.rnd[B.total-1]||'THE FINAL')}</b></h3><div data-b="cup">${cup}${ch}${f||(ch?'':oth)}</div></section>`:`<section class="lgbc"><h3><b>NEXT</b></h3><div data-b="cup"><p>The winner is in the national playoff.</p></div></section>`;
 const by=b.k[0]&&(1<<b.k.length)-b.sd.length,off=!by?'':by===1?' The number 1 team gets the first week off.':` The top ${by} get the first week off.`;
 return`<div class="lgbo" style="--c:${R.length+1}">${R.map(sec).join('')}${c}<svg class="lgbl" aria-hidden="true"></svg></div><div class="lgf"><div class="lgfn">${L.po?t3||(off&&!L.poRes?.length?`<p>${off.trim()}</p>`:''):`<p>If the season ended today.${off}</p>`}</div></div>${lgNatLine(L)}`}
/* the turns of the road at the end of a row: as tall as the way to the next row */
function turns(r){const g=r.querySelector('.lgrd.two');if(!g)return;const a=g.querySelectorAll('.lgs'),y=e=>{const b=e.querySelector('span').getBoundingClientRect();return b.top+b.height/2};const k=+g.style.getPropertyValue('--n'),e=a[k]||g.querySelector('.lgtr');if(!a[k-1]||!e)return;const t=a[k-1].getBoundingClientRect().top,d=a[k]?y(a[k])-y(a[k-1]):e.getBoundingClientRect().top+e.offsetHeight/2-y(a[k-1]);g.style.setProperty('--ly',Math.round(y(a[k-1])-t-4)+'px');g.style.setProperty('--lh',Math.round(d-6)+'px')}
/* the lines from a game to the next one */
function lines(r){const o=r.querySelector('.lgbo'),g=o&&o.querySelector('.lgbl');if(!g)return;const z=o.getBoundingClientRect(),q=k=>[...o.querySelectorAll(`.lgbx[data-b^="${k}:"]`)],P=[],X=o.scrollLeft,box=e=>{const b=e.getBoundingClientRect();return{l:b.left-z.left+X,r:b.right-z.left+X,t:b.top-z.top,h:b.height}};
 let k=1;for(;q(k).length;k++){const a=q(k-1).map(box);q(k).forEach(e=>{const b=box(e);e.dataset.f.split(',').forEach((f,s)=>{const p=a[+f];if(+f<0||!p)return;const y1=p.t+p.h/2,y2=b.t+b.h*(s?.75:.25),m=(p.r+b.l)/2;P.push(`M${p.r} ${y1}H${m}V${y2}H${b.l}`)})})}
 const c=o.querySelector('[data-b=cup]'),L0=q(k-1).map(box);if(c&&L0.length){const b=box(c),u=c.querySelector('svg'),y=u?(e=>e.t+e.h/2)(box(u)):b.t+b.h/2;L0.forEach(p=>{const y1=p.t+p.h/2,m=(p.r+b.l)/2;P.push(`M${p.r} ${y1}H${m}V${y}H${b.l+4}`)})}
 g.setAttribute('width',o.scrollWidth);g.setAttribute('height',o.clientHeight);g.innerHTML=`<path d="${P.join('')}" fill="none" stroke="var(--c-lgln)" stroke-width="3"/>`}
/* the game for third place */
function extra(L,sd){const q=(L.poRes||[]).find(x=>x.r===1),g=q&&q.games[1];return g?`<p class="lgno">Third place: ${hmEsc(short(L,g[0]))} ${g[2]} - ${g[3]} ${hmEsc(short(L,g[1]))}</p>`:''}
/* ----- the page ----- */
const tabs=()=>[['st','STANDINGS'],['t25',(n=>n?'TOP '+n:'RANKINGS')((()=>{try{return poll(LG())}catch(e){return 0}})())],['sc','SCHEDULE'],['po','PLAYOFFS'],...(S&&S.lnk&&S.std?[['fr','FRIENDS']]:[])];
/* at the right of the tabs: 'lg' the league's name (a small league), {n, two} the conference on the screen with its arrows, null nothing */
function bar(){try{const L=LG(),cf=lgCfg(L),n=confs(L,cf).length;if(n<2)return'lg';if(ST.tab==='st'){const v=confs(L,cf)[at(L,n)];return{n:v.n,two:n===2}}if(ST.tab==='po'){const B=(L.po||L.pv)&&(L.po||L.pv.wk||S.week>0)&&brackets(L,cf);if(B&&B.length>1){const b=B[whichB(L,B)];return{n:b.n,two:B.length===2}}}}catch(e){quiet('lgx:bar',e)}return null}
const barHtml=(b,at)=>b&&b!=='lg'?`<span class="lgcf" role="group" aria-label="Conference">${b.two?'':`<button type="button" ${at}="cf-" aria-label="Conference before">${tri(-1)}</button>`}${at==='data-st'?`<b>${hmEsc(b.n)}</b>`:`<button type="button" class="nm shlg" data-shh="lgm" aria-haspopup="true" aria-label="${hmEsc(b.n)}: this league">${hmEsc(b.n).replace(/ CONF$/,'<span class="ctry"> CONF</span>')}</button>`}<button type="button" ${at}="cf+" aria-label="Next conference">${tri(1)}</button></span>`:'';
const tri=d=>`<svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="${d<0?'M12 0V20L0 10Z':'M0 0V20L12 10Z'}" fill="currentColor"/></svg>`;
function turn(k){const d=k==='cf+'?1:-1,L=LG();if(ST.tab==='po'){const B=brackets(L,lgCfg(L));if(B&&!(B.length>1&&B.every(b=>b.c>=0))){whichB(L,B);D.pp+=d;lgxDraw();return}}at(L,99);D.cf+=d;const n=confs(L,lgCfg(L)).length;D.cf=((D.cf%n)+n)%n;lgxDraw()}
function lgxDraw(){const L=LG(),cf=lgCfg(L);if(!tabs().some(t=>t[0]===ST.tab))ST.tab='st';
 const b=ST.tab==='st'?standings(L,cf):ST.tab==='t25'?rankings(L):ST.tab==='sc'?schedule(L,cf):ST.tab==='fr'?MLG.friends():playoffs(L,cf);
 const bare=UI.stS?`<div class="lgbar"><button type="button" class="lgb" data-st="back">BACK</button>${tabs().map(([k,l])=>`<button type="button" class="sht${ST.tab===k?' on':''}" aria-pressed="${ST.tab===k}" data-st="${k}">${l}</button>`).join('')}${barHtml(bar(),'data-st')}</div>`:'';
 const e=$('stand'),nt=D.last!==ST.tab;D.last=ST.tab;e.innerHTML=`${bare}<div class="lgx t-${ST.tab}">${b}</div>`;if(nt)e.scrollTop=0;after()}
/* the road opens at this week, a long ranking at his team; a name that doesn't fit gets smaller letters */
function after(){try{const r=$('stand');if(!r.getClientRects().length){requestAnimationFrame(()=>{if($('stand').getClientRects().length)after()});return}const q=ST.tab+D.wk;if(ST.tab==='sc'){const e=r.querySelector('.lgrd'),n=e&&e.querySelector('.on');if(n)e.scrollLeft=n.offsetLeft-(e.clientWidth-n.offsetWidth)/2}
 if(ST.tab==='t25'&&D.to!=='t25'){const m=r.querySelector('.lgk.me');if(m&&r.scrollHeight>r.clientHeight+4)r.scrollTop=Math.max(0,m.offsetTop-r.clientHeight/2)}D.to=ST.tab;
 lines(r);turns(r);r.querySelectorAll('.lgx b').forEach(b=>{b.style.fontSize=b.style.whiteSpace=b.style.lineHeight='';const cut=()=>b.scrollWidth>b.clientWidth+1,to=m=>{for(let p=parseFloat(getComputedStyle(b).fontSize);p>m&&cut();p--)b.style.setProperty('font-size',(p-1)+'px','important')};to(/ /.test(b.textContent)?innerWidth<760?12:14:10);if(cut()){b.style.whiteSpace='normal';b.style.lineHeight='1.1';to(10)}});}catch(e){quiet('lgx:after',e)}}
function reset(){D.cf=null;D.wk=-1;D.pp=null;D.all=false;D.to=null}
$('stand').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ln){lnHubClick(b.dataset.ln);return}const k=b.dataset.st;if(!k)return;
 if(k==='back'){if(S.over&&$('season').innerHTML)showSeasonEnd();else renderHub();return}
 if(k==='more')D.more=!D.more;else if(k==='cf-'||k==='cf+')turn(k);else if(k==='all')D.all=!D.all;else if(k==='box'){const r=boxOf(LG());if(r)GST.open(GST.rec(r));return}else if(/^w\d+$/.test(k))D.wk=+k.slice(1);else{ST.tab=k;D.all=false}
 const st=$('stand').querySelector('.lgrd'),x=st?st.scrollLeft:0;lgxDraw();if(/^w\d/.test(k)){const n=$('stand').querySelector('.lgrd');if(n)n.scrollLeft=x}shDraw();const f=$('stand').querySelector('[data-st="'+k+'"]');if(f)try{f.focus({preventScroll:true})}catch(z){/*fine: focus*/}};
addEventListener('resize',()=>{if(UI.scr==='stand'){if(ST.tab==='sc'&&!D.all)lgxDraw();else after()}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{LGX})}catch(e){quiet('lgx:start',e)}});
return{draw:lgxDraw,rank,tabs,bar:()=>{const b=bar();return b==='lg'?b:barHtml(b,'data-shh')},act:turn,reset,brackets,_d:D}})();
