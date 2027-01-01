/* ---------- v6.11 (#621, clean-14) A FULL LEAGUE'S OFFSEASON ON CLEAN PAGES ----------
   By Art's approved pictures (ready\clean-14, 50 to 58). Left: the man you touched, in the team's uniform; right: name cards; one yellow button. The rules, the saving and S.xo stay in full.js, the cloud in lf.js; this file draws #ofs and
   turns a tap into their calls. KEY PLAYERS: retirements, one pick, (free agents who beat a key man), YOUR NEW TEAM. EVERYONE: three picks, free agents, cuts, YOUR NEW TEAM. WHO STARTS = the field of TEAM > ROSTER (tms.js), only before game 1.
   Leagues with friends: YOUR WISH LIST, then who is ready; the one who runs the league has the yellow button.
     XOP.solo(st)  draws the step 'ret' | 'dr' | 'fa' | 'cut' | 'depth'     XOP.linked(st)  'dr' | 'fa' | 'cut' | 'who'     XOP.tap(e)  a tap in #ofs     XOP.msg(h)  a page with words only ---------- */
const XOP=(()=>{
const D={man:null,all:false,who:false,spot:null,pg:'',hat:{},hk:''},T=TMS.kit,up=s=>hmEsc(String(s||'').toUpperCase()),r1=v=>stdR1(v).toFixed(1),low=s=>String(s).charAt(0)+String(s).slice(1).toLowerCase();
const POS=ps=>ps==='OL'?'Offensive lineman':low(XO_PN[ps]||RR_FULL[ps]||ps),isSt=p=>p.sl<(STD_NS[p.ps]||1),hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%9973;return h},num=p=>{const L=T.NUM[p.ps]||[40],i=p.sl!=null&&xoTeam().ro.some(q=>q.id===p.id)?p.sl:hash(p.id||p.nm);return L[i%L.length]},dnum=p=>{const L=T.NUM[p.ps]||[40];return L[hash(p.id||p.nm)%L.length]};
const helm=i=>{const k=S.id+'|'+S.std.ssn;if(D.hk!==k){D.hk=k;D.hat={}}if(D.hat[i]==null){let x=null;try{x=S.lg&&S.lg.teams[i]}catch(e){quiet('xop:helm',e)}D.hat[i]=x?MTE.hat(x,34):''}return D.hat[i]};
const X_='<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" stroke-width="4"/></svg>',UP='<svg width="17" height="18" viewBox="0 0 17 18" aria-hidden="true"><path d="M8.500 0L17 9H12V18H5V9H0Z" fill="currentColor"/></svg>',
 OK='<svg width="26" height="22" viewBox="0 0 26 22" role="img" aria-label="Ready"><path d="M3 12l7 7L23 3" stroke="currentColor" stroke-width="5" fill="none"/></svg>',CLK='<svg width="26" height="26" viewBox="0 0 26 26" role="img" aria-label="Not ready"><circle cx="13" cy="13" r="10.500" fill="none" stroke="currentColor" stroke-width="3"/><path d="M13 7v7l4 3" stroke="currentColor" stroke-width="3" fill="none"/></svg>';
const B=(a,t,c,o)=>{o=o||{};return`<button type="button" class="${c||'stb'}" data-xq="${a}"${o.off?' disabled':''}${o.lab?` aria-label="${hmEsc(o.lab)}"`:''}>${t}${o.sm?`<small>${o.sm}</small>`:''}</button>`};
/* ----- the frame ----- */
/* o = {h, sub, hd (more buttons on top), man, body, foot, say (a line over the buttons), over (a sheet), cls} */
function xPage(o){const c=myC();return`<div class="xop ${o.cls||''}"><header class="rkh"><h1>${o.h}</h1><p class="xopt"><i style="background:linear-gradient(${c.c} 50%,${c.d} 50%)"></i><span><b>${up(S.name)}</b><small>${o.sub||''}</small></span></p><span></span>${o.hd==null?B('ros','ROSTER','kbt'):o.hd}${B('home','HOME','kbt y')}</header>
 ${o.full||`<div class="xopb"><aside class="xopm">${o.man||''}</aside><section class="xopr">${o.body}${o.say?`<p class="xops" role="status">${o.say}</p>`:''}${o.foot?`<div class="xopf">${o.foot}</div>`:''}</section></div>`}${o.over||''}</div>`}
/* the man at the left: m = {ps, nm, ag, ov, pt, id, sl}, word = the last line, w its class, pose: 'b' stands, 'w' cheers, 'l' leaves */
function xLeft(m,word,w,pose,no){const c=MTE.mine();return`<div class="xopp" aria-hidden="true">${MTE.stand(c.c)}<div>${m?MTE.man(Object.assign({},c,{num:no||num(m)}),pose||'b',260).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" '):''}</div></div>${m?`<div class="xopi"><h2><b>${hmEsc(m.nm)}</b><strong>${r1(m.ov!=null?m.ov:stdOv(m))}</strong></h2><p>${POS(m.ps)}${m.ag?`, age ${m.ag|0}`:''}</p>${m.pt!=null?`<p class="xopk">${T.stars(stdStars(m.pt))} can become</p>`:''}${word?`<p class="w ${w||''}">${word}</p>`:''}</div>`:''}`}
/* a man's card: o = {a: the tap, on: chosen, cls, word, tag: in place of the position, press} */
const card=(p,o)=>`<button type="button" class="xopc${o.on?' on':''}${o.cls?' '+o.cls:''}" data-xq="${o.a}:${hmEsc(p.id)}" aria-pressed="${!!o.on}"><i>${o.tag||p.ps}</i><span><b>${hmEsc(p.nm)}</b><small>${T.stars(stdStars(p.pt))}<em>${o.word||''}</em></small></span><strong>${r1(stdOv(p))}</strong></button>`;
const line=(ps,nm,txt,ov,o)=>{o=o||{};return`<${o.a?'button type="button"':'div'} class="xopl${o.cls?' '+o.cls:''}"${o.a?` data-xq="${o.a}"`:''}><i>${o.ic||ps}</i><b>${hmEsc(nm)}</b><span>${txt}</span><strong>${ov==null?'':r1(ov)}</strong></${o.a?'button':'div'}>`};
const filt=cur=>`<nav class="xopn" aria-label="Position">${['ALL',...STD_POS].map(k=>`<button type="button" class="${cur===k?'on':''}" data-xq="f:${k}" aria-pressed="${cur===k}">${k}</button>`).join('')}</nav>`;
const grid=(h,none)=>`<div class="xopg" tabindex="-1">${h||`<p class="xop0">${none||'Nobody at this position.'}</p>`}</div>`;
const draftList=(t,a)=>kpOn()?byGain(t,a):xoDraftOrder(t,a);
const hint=(t,p)=>low(xoHint(t,p)),byGain=(t,a)=>a.map(p=>({p,g:xoGain(t,p)})).sort((x,y)=>y.g-x.g||stdOv(y.p)-stdOv(x.p)).map(z=>z.p),pick=(L,id)=>L.find(p=>p.id===id)||L[0]||null,at=(L,f)=>f==='ALL'?L:L.filter(p=>p.ps===f);
function xDraw(pg,h){const o=$('ofs'),q=o.querySelector('.xopg,.xopz'),y=D.pg===pg&&q?q.scrollTop:0,f=document.activeElement,k=f&&o.contains(f)&&f.dataset?f.dataset.xq:null;o.innerHTML=h;D.pg=pg;show('ofs');const z=o.querySelector('.xopg,.xopz');if(z&&y)z.scrollTop=y;TMS.fit(o);
 const b=k&&[...o.querySelectorAll('[data-xq]')].find(e=>e.dataset.xq===k&&!e.disabled)||(k?o.querySelector('.stgo:not(:disabled)'):null);if(b)try{b.focus({preventScroll:true})}catch(e){/*fine: focus*/}}
const msg=h=>xDraw('msg',xPage({h:'OFFSEASON',sub:'',man:'',body:`<p class="xop0">${h}</p>`,foot:lfFull()?B('sync','UPDATE'):''}));
/* ----- 50 RETIREMENTS ----- */
function ret(){const R=S.xo.ret,t=xoTeam(),mine=R.mine,find=(ps,nm)=>t.ro.find(p=>p.ps===ps&&p.nm===nm),rows=[];
 mine.forEach((q,i)=>rows.push({m:{ps:q[0],nm:q[1],ag:q[2],ov:q[3],id:q[1]},w:'He retires. Thank you!',h:o=>line(q[0],q[1],`Age ${q[2]}, a ${q[4]?'starter':'backup'}`,q[3],o)}));
 R.ups.forEach(q=>{const p=find(q[0],q[1]);rows.push({m:p||{ps:q[0],nm:q[1],ov:q[2],id:q[1]},w:'A starter now',c:'g',h:o=>line(q[0],q[1],'moves up, a starter now',q[2],Object.assign({ic:UP},o,{cls:'up '+(o.cls||'')}))})});
 const i=Math.min(D.man|0,Math.max(0,rows.length-1)),m=rows[i],best=t.ro.slice().sort((a,b)=>stdOv(b)-stdOv(a))[0],n=mine.length?2:4;
 return xPage({h:'RETIREMENTS',sub:'After season '+S.xo.sn,man:m?xLeft(m.m,m.w,m.c,m.c?'b':'b'):xLeft(best,'He stays','g'),body:`<div class="xopz" tabindex="-1"><h3>LEAVE YOUR TEAM</h3>${mine.length?'':`<p class="xop0">Everybody stays.</p>`}${rows.map((r,k)=>r.h({a:'m:'+k,cls:k===i?'on':''})).join('')}
  ${R.top.length?`<h3>AROUND THE LEAGUE: ${R.n} RETIRED</h3><div class="xop2">${R.top.slice(0,n).map(q=>`<div class="xopa">${helm(q[0])}<span><b>${q[1]} ${hmEsc(q[2])}</b><small>${up(xoNm(q[0]))}</small></span><strong>${r1(q[4])}</strong></div>`).join('')}</div>`:''}</div>`,foot:B('next','GO TO THE DRAFT','stgo')+B('auto','DO IT ALL FOR ME','stb',{sm:'The whole offseason'})})}
/* ----- 51, 52 THE DRAFT ----- */
const N=()=>S.std.teams.length,who=k=>{const dr=S.std.dr,q=dr.pk[k],t=dr.ord[k%N()],p=q&&S.std.teams[q[0]]&&S.std.teams[q[0]].ro.find(z=>z.id===q[1]);return{t:q?q[0]:t,p}};
function allPicks(){const n=N(),done=S.std.dr.pk.length,me=xoMe(),R=Math.min(3,Math.floor(done/n)+1);let h='';for(let r=0;r<R;r++){h+=`<h3>ROUND ${r+1}</h3><div class="xop3">`;for(let i=0;i<n;i++){const k=r*n+i,w=who(k);h+=`<div class="${w.t===me?'me':''}"><small>${k+1}</small>${helm(w.t)}<i>${w.p?w.p.ps:''}</i><b>${w.p?hmEsc(w.p.nm):w.t===me?'YOU':''}</b><strong>${w.p?r1(stdOv(w.p)):''}</strong></div>`}h+='</div>'}
 return`<div class="xopv" data-xq="allx"><section role="dialog" aria-modal="true" aria-label="All picks">${h}</section>${B('allx',X_,'tmx',{lab:'Close'})}</div>`}
/* the helmets in this round's order; the row starts so that YOU is always seen */
function order(){const n=N(),me=xoMe(),ord=S.std.dr.ord,r=Math.floor(S.std.dr.pk.length/n),y=ord.indexOf(me),V=Math.min(innerWidth<420?7:8,n),a=Math.max(0,Math.min(n-V,y-3));let h='';for(let i=a;i<a+V;i++){const w=who(r*n+i);h+=`<span class="${w.t===me?'me':''}">${helm(w.t)}<b>${i+1}${w.t===me?' YOU':w.p?' '+w.p.ps:''}</b></span>`}return`<button type="button" class="xopo" data-xq="all" style="--n:${V}" aria-label="All picks">${h}</button>`}
function draft(){const L=S.std,x=S.xo,t=xoTeam(),n=N(),k=L.dr.pk.length,kp=kpOn(),G=draftList(t,L.dr.cls),A=kp?G.slice(0,5):at(G,x.flt),m=A.find(p=>p.id===x.sel[0])||A[0]||null,c=A.map(p=>card(p,{a:'p',on:p===m,word:hint(t,p)})).join('');
 const o={h:'THE DRAFT',man:xLeft(m,m?hint(t,m):'','y'),over:D.all?allPicks():''};
 if(kp)return xPage(Object.assign(o,{sub:`Your first pick: number ${L.dr.ord.indexOf(xoMe())+1}`,body:order()+grid(c+B('auto','<b>PICK FOR ME</b><small>You get the best fit</small>','xopc pf')),foot:B('pick',`PICK ${up(m&&m.nm)}`,'stgo',{sm:'Rounds 2 and 3 are picked for you',off:!m})}));
 return xPage(Object.assign(o,{sub:`Round ${Math.floor(k/n)+1} of 3, pick ${k%n+1}`,body:filt(x.flt)+grid(c,'Nobody at this position is left.'),foot:B('pick',m?`PICK ${up(m.nm)}`:'PICK A PLAYER','stgo',{off:!m})+B('auto','PICK FOR ME')+B('all','ALL PICKS')}))}
/* ----- 53 FREE AGENTS ----- */
const mxFa=t=>(S.std.rules.full.fa.signs|0)+xoHoles(t);
const holes=t=>{const m=FULL.minOf(S.std.rules),o=[];for(const ps in m){const h=m[ps]-t.ro.filter(p=>p.ps===ps).length;if(h>0)o.push([ps,h])}return o},need=H=>'You need '+H.slice(0,2).map(([ps,h])=>{const w=(XO_PN[ps]||ps).toLowerCase();return h>1?h+' '+w.replace(/man$/,'men')+(/man$/.test(w)?'':'s'):(/^[aeiou]/.test(w)?'an ':'a ')+w}).join(' and ')+(H.length>2?' and more':'');
function faList(t,flt){const H=holes(t).map(h=>h[0]),G=byGain(t,kpOn()?kpFaBetter(t,S.std.fa):S.std.fa);return kpOn()?G:at(G.filter(p=>H.includes(p.ps)).concat(G.filter(p=>!H.includes(p.ps))),flt)}
function agents(){const x=S.xo,t=xoTeam(),H=holes(t),A=faList(t,x.flt),m=pick(A,D.man),k=x.sel.length;
 return xPage({h:'FREE AGENTS',sub:H.length?need(H):`No money: sign up to ${mxFa(t)}`,man:xLeft(m,m?hint(t,m):''),body:(kpOn()?'':filt(x.flt))+grid(A.map(p=>{const s=x.sel.includes(p.id);return card(p,{a:'s',on:s,cls:!s&&p===m?'see':'',word:s?'Sign him':hint(t,p)})}).join(''),!x.flt||x.flt==='ALL'?faNone(H):''),foot:B(k?'sign':'skip',k?`SIGN ${k} PLAYER${k>1?'S':''}`:'SIGN NOBODY','stgo')+(k?B('clr','CLEAR'):'')})}
/* ----- 54 CUTS ----- */
/* the least needed first (the game's own cuts), the men at their position's minimum last; the order does not move while he taps */
function cutList(t){const A=xoAutoCut(t),m=FULL.minOf(S.std.rules),c=ps=>t.ro.filter(p=>p.ps===ps).length,lk=p=>c(p.ps)<=m[p.ps],R=t.ro.filter(p=>!A.includes(p.id)).sort((a,b)=>lk(a)-lk(b)||xoV(a)-xoV(b));return A.map(id=>t.ro.find(p=>p.id===id)).concat(R)}
/* v6.27 (#668): nobody is free this year: what happens to the holes */
function faNone(H){const n=H.reduce((a,h)=>a+h[1],0);return'No free agents this year.'+(n?` ${['','One walk-on','Two walk-ons','Three walk-ons'][n]||n+' walk-ons'} will join.`:'')}
function cuts(sel,flt,foot,say){const t=xoTeam(),sur=xoSurplus(t),hl=xoHoles(t),A=at(cutList(t),flt),m=pick(A,D.man),W=p=>sel.includes(p.id)?'Cut':!xoCutOK(t,p,sel)?'You need him':isSt(p)?'Starter':'Backup',left1=sur-sel.length;
 return xPage({h:`CUT ${sur} PLAYER${sur>1?'S':''}`,sub:`You have ${t.ro.length}${hl?` and ${hl>1?hl+' walk-ons':'a walk-on'}`:''}, a team keeps ${FULL.rosterSize(S.std.rules)}`,man:xLeft(m,m?(isSt(m)?'Starter':'Backup')+(sel.includes(m.id)?', cut':''):'',m&&sel.includes(m.id)?'r':'',m&&sel.includes(m.id)?'l':'b'),
  body:filt(flt)+grid(A.map(p=>{const w=W(p);return card(p,{a:'c',on:w==='Cut',cls:w==='Cut'?'cut':w==='You need him'?'no':p===m?'see':'',word:w})}).join('')),say,foot:foot(left1,sur)})}
/* ----- 55 YOUR NEW TEAM ----- */
function newTeam(){const L=S.std,x=S.xo,t=xoTeam(),info=x.info||{cut:[],filled:[]},n=N(),on=(ps,nm)=>t.ro.find(p=>p.ps===ps&&p.nm===nm),IN=[],OUT=[],seen=new Set();
 const add=(p,w)=>{if(p&&!seen.has(p.id)){seen.add(p.id);IN.push([p,w])}};
 (x.kpPk||[]).slice().sort((a,b)=>a[0]-b[0]).forEach(q=>add(on(q[1],q[2]),'Draft, round '+(Math.floor(q[0]/n)+1)));(x.sgn||[]).forEach(q=>add(on(q[0],q[1]),'Signed'));info.filled.forEach(f=>add(on(f[0],f[1]),f[2]==='walkon'?'Walk-on':'Signed'));
 (x.ret&&x.ret.mine||[]).forEach(q=>OUT.push([q[0],q[1],'Retired',q[3]]));info.cut.forEach(c=>{const p=c[2]!=null?null:L.fa.find(z=>z.ps===c[0]&&z.nm===c[1]);OUT.push([c[0],c[1],'Cut',c[2]!=null?c[2]:p?stdOv(p):null])});
 const f=IN.length&&/^Draft/.test(IN[0][1])?IN[0][0]:null,m=f||(IN[0]&&IN[0][0])||t.ro.slice().sort((a,b)=>stdOv(b)-stdOv(a))[0],row=(ps,nm,w,ov,c)=>`<div class="xopw ${c}"><i>${ps}</i><span><b>${hmEsc(nm)}</b><small>${w}</small></span><strong>${ov==null?'':r1(ov)}</strong></div>`;
 return xPage({h:'YOUR NEW TEAM',sub:'Ready for season '+L.ssn,man:xLeft(m,f?(isSt(f)?'Your first pick, starts now':'Your first pick'):IN.length?'New on your team':'Your best man','',IN.length?'w':'b',f?dnum(f):0),body:`<div class="xopz xop2" tabindex="-1"><div><h3 class="g">IN</h3>${IN.map(q=>row(q[0].ps,q[0].nm,q[1],stdOv(q[0]),'in')).join('')||'<p class="xop0">Nobody new.</p>'}</div><div><h3 class="r">OUT</h3>${OUT.map(q=>row(q[0],q[1],q[2],q[3],'out')).join('')||'<p class="xop0">Nobody left.</p>'}</div></div>`,
  say:'Your best men start by themselves. WHO STARTS lets you change it, only before game 1.',foot:B('go',`START SEASON ${L.ssn}`,'stgo')+B('who','WHO STARTS')})}
/* ----- 56 WHO STARTS ----- */
const lk=()=>!!S.lnk,dcNow=()=>lk()?LF.dc:S.xo.dc,bestDc=t=>{const o={};for(const ps of STD_POS)o[ps]=t.ro.filter(p=>p.ps===ps).sort((a,b)=>xoV(b)-xoV(a)||(a.id<b.id?-1:1)).map(p=>p.id);return o},fixed=ps=>!lk()&&kpOn()&&!KP_ONE.includes(ps),starts=dc=>STD_POS.map(ps=>dc[ps].slice(0,STD_NS[ps]||1).slice().sort().join()).join('|');
function starters(){const t=xoTeam(),cur=xoDcOf(t);if(!dcNow()){if(lk())LF.dc=cur;else S.xo.dc=cur}const dc=dcNow(),by={};for(const p of t.ro)by[p.id]=p;
 const tall=innerHeight>innerWidth&&innerWidth<700,P=[];for(const ps of STD_POS)dc[ps].slice(0,STD_NS[ps]||1).forEach(id=>{if(by[id])P.push(by[id])});const c=MTE.mine(),ch=starts(dc)!==starts(bestDc(t));
 const spots=T.spots(P,tall).map(([p,x,r])=>`<button type="button" class="tmc${T.DEF.includes(p.ps)?' d':''}${fixed(p.ps)?' no':''}" data-xq="w:${p.ps}:${dc[p.ps].indexOf(p.id)}" style="left:${x.toFixed(1)}%;--r:${r}" aria-label="${hmEsc(p.nm)}, ${POS(p.ps).toLowerCase()}, ${r1(stdOv(p))}"><b>${hmEsc(p.nm)}</b><span><i>${p.ps}</i> ${r1(stdOv(p))}</span></button>`).join('');
 const go=lk()?B('dsave',LF.busy?'SAVING...':'SAVE','stgo',{off:LF.busy||xoDcSame(dc,cur)}):B('go2',`START SEASON ${S.std.ssn}`,'stgo');
 return xPage({h:'WHO STARTS',cls:'who',sub:lk()&&LF.msg?hmEsc(LF.msg):'Tap a man to change him',hd:B('back','BACK','kbt'),full:`<div class="tmf${tall?' tall':''}" style="--tm:${PPTEAM.mix(c.c,'#10101c',.62)}"><div class="tmw">${spots}</div><div class="xopu">${go}${ch?B('best','BEST MEN START'):''}</div></div>`,over:D.spot?sheet(t,dc,by):''})}
function sheet(t,dc,by){const[ps,i]=D.spot,a=dc[ps],ns=STD_NS[ps]||1,m=by[a[i]],R=[m].concat(a.slice(ns).map(id=>by[id]).filter(Boolean)),c=MTE.mine();
 return`<div class="tmd" data-xq="wx"><section role="dialog" aria-modal="true" aria-label="${POS(ps)}: who starts?"><div class="tmdm" aria-hidden="true">${MTE.man(Object.assign({},c,{num:num(m)}),'b',260).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}</div><div class="xope"><h2>${POS(ps)}: who starts?</h2><div class="xopz">${R.map((p,k)=>`<div class="${k?'':'on'}"><span><b>${hmEsc(p.nm)}</b><small>${T.stars(stdStars(p.pt))} Age ${p.ag|0}</small></span><strong>${r1(stdOv(p))}</strong>${k?B('sw:'+hmEsc(p.id),'START HIM','btn',{lab:'Start '+p.nm}):'<em>STARTS</em>'}</div>`).join('')}</div>${R.length<2?'<p>Nobody plays behind him.</p>':S.credits!=null&&!lk()&&!fixed(ps)?'<p>Credits you spent on a man help only while he starts.</p>':''}</div>${B('wx',X_,'tmx',{lab:'Close'})}</section></div>`}
/* START HIM: he takes the spot; the man who loses it goes to the bench, where the best stand first */
function swap(id){const[ps,i]=D.spot,dc=dcNow(),a=dc[ps],ns=STD_NS[ps]||1,by={};for(const p of xoTeam().ro)by[p.id]=p;const S0=a.slice(0,ns);S0[i]=id;dc[ps]=S0.concat(a.filter(x=>!S0.includes(x)).sort((x,y)=>xoV(by[y])-xoV(by[x])||(x<y?-1:1)));D.spot=null}
/* ----- 57, 58 LEAGUES WITH FRIENDS ----- */
const say=()=>LNA.busy?'Working...':LF.busy?'Saving...':hmEsc(LF.msg||LF.com||LNA.msg||S.lnk.err||''),STEP={dr:'THE DRAFT',fa:'FREE AGENCY',cut:'THE CUTS'};
function wish(st){const L=S.std,t=xoTeam(),kp=kpOn()&&st==='dr',A=st==='dr'?(kp?byGain(t,L.dr.cls).slice(0,5):at(draftList(t,L.dr.cls),LF.flt)):faList(t,LF.flt),n=LF.sel.length,m=pick(A,D.man),b=LF.busy,rk=id=>LF.sel.indexOf(id)+1,H=st==='fa'?holes(t):[];
 const c=A.map(p=>{const r=rk(p.id);return card(p,{a:'l',on:!!r,cls:!r&&p===m?'see':'',tag:r&&!kp?'#'+r:'',word:r?(kp?'Your pick':'On your list'):hint(t,p)})}).join('')+(kp?B('pfm','<b>PICK FOR ME</b><small>You get the best fit</small>','xopc pf',{off:b}):'');
 const main=n?B('save',kp?`SAVE ${up((A.find(p=>p.id===LF.sel[0])||{nm:'MY PICK'}).nm)}`:`SAVE MY LIST (${n})`,'stgo',{sm:kp?'If he is still there. Rounds 2 and 3 are picked for you':st==='dr'?'Every round you get the first one still there':`Up to ${mxFa(t)} sign, the first ones still free`,off:b}):st==='fa'?B('none','SIGN NOBODY','stgo',{off:b}):B('save','TAP YOUR FAVORITES','stgo',{off:1});
 return xPage({h:kp?'THE DRAFT':'YOUR WISH LIST',sub:kp?'Your first pick':H.length?need(H):st==='dr'?'The draft: tap your favorites in order':'Free agents: tap your favorites in order',man:xLeft(m,m?(rk(m.id)&&!kp?`Number ${rk(m.id)} on your list`:hint(t,m)):'','y'),body:(kp||kpOn()?'':filt(LF.flt))+grid(c),say:say(),foot:main+(n&&!kp?B('clr','CLEAR'):'')+(st==='dr'&&!kp?B('pfm','PICK FOR ME','stb',{off:b}):'')})}
function what(st,r,me){if(st==='cut')return r.state==='none'?'Nothing to cut':r.state==='in'?`Cuts ${r.n}`:r.bad?'The cuts do not fit':'Not ready yet';if(r.state!=='in')return'Not ready yet';return r.n?`A list of ${r.n} player${r.n>1?'s':''}`:st==='dr'?`Picked for ${me?'you':'him'}`:'Signs nobody'}
function ready(st){const es=S.lnk.es&&S.lnk.es.stage===st?S.lnk.es:null,me=lfMe(),t=xoTeam(),R=es?es.rows.slice().sort((a,b)=>(b.t===me)-(a.t===me)):[],W=R.filter(r=>r.state!=='in'&&r.state!=='none'),nm=r=>up(r.pn||r.nm),wn=W.length>2?W.length+' friends':W.map(nm).join(' and '),com=lnIsCommish(S),b=LNA.busy||LF.busy;
 const src=st==='dr'?S.std.dr.cls:S.std.fa,w=st==='cut'?null:src.find(p=>p.id===LF.sel[0]),m=w||t.ro.slice().sort((x,y)=>stdOv(y)-stdOv(x))[0],chg=lfIn(st)&&!(st==='cut'&&!lfCutNeed())?B('undo',st==='cut'?'CHANGE MY CUTS':'CHANGE MY LIST','stb',{off:b}):'';
 return xPage({h:STEP[st],cls:'rdy',sub:es?`${R.length-W.length} of ${R.length} ${R.length===1?'is':'are'} ready`:'',hd:B('sync','UPDATE','kbt',{off:b||LNK.busy})+B('ros','ROSTER','kbt'),man:xLeft(m,w?'Number 1 on your list':'Your best man','y'),
  body:`<div class="xopz" tabindex="-1">${R.map(r=>{const i=r.state==='in'||r.state==='none';return`<div class="xopa rd${r.t===me?' me':''}">${helm(r.t)}<span><b>${r.t===me?'YOU':nm(r)}</b><small>${up(r.nm)}</small></span><em class="${i?'':'no'}">${what(st,r,r.t===me)}</em><u class="${i?'':'no'}">${i?OK:CLK}</u></div>`}).join('')||'<p class="xop0">The computer runs every team.</p>'}</div>`,say:say(),
  foot:(com?B('run',`RUN ${STEP[st]}${W.length?' NOW':''}`,'stgo',{sm:W.length?`The computer ${st==='cut'?'cuts':'picks'} for ${wn}`:'',off:b}):`<p class="xopy">${W.length?`Waiting for ${wn}, then the commissioner`:'Everybody is ready. Waiting for the commissioner.'}</p>`)+chg})}
/* ----- the pages ----- */
function solo(st){const x=S.xo,L=S.std;if(D.st!==st+L.ssn+S.id+(st==='dr'?L.dr.pk.length:'')){D.st=st+L.ssn+S.id+(st==='dr'?L.dr.pk.length:'');D.man=null;D.all=D.who=false;D.spot=null}
 if(st==='cut'&&!x.cutI){x.cutI=1;x.sel=xoAutoCut(xoTeam())}
 const h=st==='ret'?ret():st==='dr'?draft():st==='fa'?agents():st==='cut'?cuts(x.sel,x.flt,(n,sur)=>B('cut',n?`PICK ${n} MORE TO CUT`:sur>1?`CUT THESE ${sur}`:'CUT HIM','stgo',{off:!!n})+B('bestc','BEST CUTS','stb',{sm:'Picked for you'})):D.who?starters():newTeam();xDraw(st+(D.who?'w':''),h)}
function linked(st){const k='l'+st+S.std.ssn+S.id;if(D.st!==k){D.st=k;D.man=null;D.all=D.who=false;D.spot=null}if(st==='who'){xDraw('who',starters());return}
 const t=xoTeam(),open=!lfIn(st)&&!(st==='cut'&&!xoSurplus(t));if(open&&st==='cut'&&!LF.cutI){LF.cutI=1;if(!LF.sel.length)LF.sel=xoAutoCut(t)}
 xDraw('l'+st+open,open?(st==='cut'?cuts(LF.sel,LF.flt,(n,sur)=>B('save',n?`PICK ${n} MORE TO CUT`:'SAVE MY CUTS','stgo',{off:!!n||LF.busy})+B('bestc','BEST CUTS','stb',{sm:'Picked for you'}),say()):wish(st)):ready(st))}
/* ----- taps ----- */
const again=()=>lk()?(LF.depth&&!lfOn()?linked('who'):lfDraw()):xoDraw();
function cutTap(sel,id){const t=xoTeam(),p=t.ro.find(q=>q.id===id),sur=xoSurplus(t),i=sel.indexOf(id);D.man=id;if(i>=0)sel.splice(i,1);else if(!p)return;else if(!xoCutOK(t,p,sel))notice('You need him: that position is at its minimum');else if(sel.length>=sur)notice('Cut '+sur+', no more. Tap one off first');else sel.push(id)}
function tap(e){const b=e.target.closest('[data-xq]');if(!b||b.disabled||!S||!S.std)return;const q=b.dataset.xq,i=q.indexOf(':'),k=i<0?q:q.slice(0,i),v=i<0?'':q.slice(i+1),L=S.std,x=S.xo,me=xoMe(),t=xoTeam();
 if((k==='allx'||k==='wx')&&!b.matches('button')&&e.target.closest('section'))return;
 if(k==='ros'){openRoster();return}if(k==='home'){try{save()}catch(z){quiet('xop:home',z)}openHome();return}
 if(k==='all'||k==='allx'){D.all=k==='all';again();return}
 if(k==='w'){const[ps,n]=v.split(':');if(fixed(ps)){notice('The best man always starts here');return}D.spot=[ps,+n];again();return}if(k==='wx'){D.spot=null;again();return}if(k==='sw'){swap(v);if(!lk())save();again();return}
 if(k==='best'){if(lk())LF.dc=bestDc(t);else{x.dc=bestDc(t);save()}again();return}
 if(lk())return linkTap(k,v,L,t);
 if(!x)return;
 if(k==='m'){D.man=+v;again()}else if(k==='next'){x.st='dr';save();xoDraw()}
 else if(k==='auto'&&x.st==='ret'){   /* the whole offseason by itself, my team included */
  let r;try{r=FULL.offseasonFull(L,{ctx:STD.newCtx()})}catch(er){notice('That did not work');return}xoRecord(r);xoDone(r);stdSync(S);save();xoDraw()}
 else if(k==='auto')xoCall({picks:kpOn()?[{t:me,id:null},{t:me,id:null},{t:me,id:null}]:[{t:me,id:(draftList(t,L.dr.cls)[0]||{id:null}).id}]});
 else if(k==='p'){x.sel=[v];again()}
 else if(k==='pick'){const G=draftList(t,L.dr.cls),A=kpOn()?G.slice(0,5):at(G,x.flt),m=A.find(p=>p.id===x.sel[0])||A[0];if(m)xoCall({picks:kpOn()?[{t:me,id:m.id},{t:me,id:null},{t:me,id:null}]:[{t:me,id:m.id}]})}   /* KEY PLAYERS: rounds 2 and 3 are picked for me */
 else if(k==='f'){x.flt=v;D.man=null;if(x.st==='dr'||L.ph==='dr')x.sel=[];$('ofs').querySelectorAll('.xopg').forEach(g=>g.scrollTop=0);again()}
 else if(k==='s'){const n=x.sel.indexOf(v),mx=mxFa(t);D.man=v;if(n>=0)x.sel.splice(n,1);else if(x.sel.length<mx)x.sel.push(v);else notice('You can sign up to '+mx);save();again()}
 else if(k==='clr'){x.sel=[];save();again()}else if(k==='skip')xoCall({signs:[{t:me,ids:[]}]});else if(k==='sign')xoCall({signs:[{t:me,ids:x.sel.slice()}]});
 else if(k==='c'){cutTap(x.sel,v);save();again()}else if(k==='bestc'){x.sel=xoAutoCut(t);D.man=x.sel[0];save();again()}else if(k==='cut')xoCall({cuts:[{t:me,ids:x.sel.slice()}]});
 else if(k==='who'||k==='back'){D.who=k==='who';D.spot=null;again()}
 else if(k==='go'||k==='go2'){const c=xoDcOf(t),o={};if(x.dc)for(const ps of STD_POS)if(x.dc[ps]&&x.dc[ps].join()!==c[ps].join())o[ps]=x.dc[ps];xoFinish(Object.keys(o).length?o:null)}}
function linkTap(k,v,L,t){const st=L.ph;
 if(k==='sync'){lfSync();return}
 if(k==='back'){LF.depth=false;LF.dc=null;LF.msg='';D.spot=null;renderHub();return}if(k==='dsave'){lfDepthSave();return}
 if(!lfOn())return;
 if(k==='f'){LF.flt=v;D.man=null;again()}else if(k==='clr'){LF.sel=[];again()}
 else if(k==='l'){const n=LF.sel.indexOf(v),mx=st==='dr'?60:30;D.man=v;if(st==='dr'&&kpOn())LF.sel=n>=0?[]:[v];else if(n>=0)LF.sel.splice(n,1);else if(LF.sel.length<mx)LF.sel.push(v);else notice('Your list can have up to '+mx+' players');again()}
 else if(k==='c'){cutTap(LF.sel,v);again()}else if(k==='bestc'){LF.sel=xoAutoCut(t);D.man=LF.sel[0];again()}
 else if(k==='undo')lfSave({[st]:null},'Change it and save again.');   /* the list stays on the page */
 else if(k==='pfm'){LF.sel=[];lfSave({dr:[]},'Saved: the computer picks for you.')}else if(k==='none')lfSave({fa:[]},'Saved: you sign nobody.');
 else if(k==='save'){if(st==='cut'){if(LF.sel.length&&LNC.cutCheck(L,lfMe(),LF.sel).ok)lfSave({cut:LF.sel.slice()});else notice('Cut exactly '+xoSurplus(t))}else lfSave({[st]:LF.sel.slice()})}
 else if(k==='run'){const es=S.lnk.es,W=es&&es.stage===st?es.rows.filter(r=>r.state!=='in'&&r.state!=='none'):[];if(!W.length){lfStep('step',false);return}const n=W.map(r=>up(r.pn||r.nm)).join(', ');QBOX.ask({t:`Run ${STEP[st].toLowerCase()} now?`,p:`${n} ${W.length>1?'are':'is'} not ready. The computer ${st==='cut'?'cuts':'picks'} for ${W.length>1?'them':n}.`,b:[['WAIT',()=>{}],['RUN IT',()=>lfStep('step',true)]],safe:0})}}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||UI.scr!=='ofs'||scrOpenOv().length)return;if(D.all||D.spot||D.who||LF.depth&&!lfOn()){e.preventDefault();e.stopImmediatePropagation();if(D.all)D.all=false;else if(D.spot)D.spot=null;else if(D.who)D.who=false;else{LF.depth=false;LF.dc=null;renderHub();return}again()}},true);
let tw=innerHeight>innerWidth;addEventListener('resize',()=>{const w=innerHeight>innerWidth;if(UI.scr==='ofs'&&w!==tw&&/w/.test(D.pg))again();else if(UI.scr==='ofs')TMS.fit($('ofs'));tw=w});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{XOP})}catch(e){quiet('xop:start',e)}});
return{solo,linked,tap,msg,_d:D}})();
