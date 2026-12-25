/* ---------- v5.69 (#430): RANKED SEASONS ----------
   A season lasts 3 weeks. Each has its own look, and each rank its own emblem in it (sea-art.js). The emblem of your current rank is PAINTED at midfield in ranked games (p4-draw.js flBuild,
   midfield 5) and in full colour on RANKED, on the title card before a ranked kickoff, and on the new-season card.
   THE ONE DATE: SEA_START, the day S01 starts (midnight Eastern, written as a time in UTC). null = no seasons yet: nothing here shows and no rating moves.
   A NEW SEASON: a rating above 500 moves halfway back to 500 (900 -> 700), once, however many were missed; 500 and below stays. Peak, unlocks, record and stats are kept. A ranked game in
   progress is finished (or forfeited) first, in the old season. The first season resets nothing.
   SAVED: with the ranked record on the phone: st.sn = the season it is in (0 = S01), st.sb = {season: best rank 0-9 after a finished game}, st.sno = the new-season card still to show.
   In the cloud profile: se = "season;season:rank,..." (seasons counted from 1), one short text. Looks and the ranked rating only: no play change. */
const SEA_START=null;
const SEA_MS=21*864e5,SEA=[['S01','OPENING DRIVE'],['S02','FROSTBITE'],['S03','STORM SEASON']],SEAD={in:0,p:{},no:0,ct:0,el:null,bn:null};
const seaT=()=>typeof window!=='undefined'&&window.__SEANOW||Date.now(),seaT0=()=>{const v=typeof window!=='undefined'&&window.__SEASTART||SEA_START,t=v==null?NaN:Date.parse(v);return isFinite(t)?t:null};   /* the two window values: tests only */
/* the season at a time: 0, 1, 2 ... or -1 before S01 (or with no date) */
function seaAt(t){const a=seaT0();return a==null||t<a?-1:Math.floor((t-a)/SEA_MS)}
const seaIx=()=>seaAt(seaT());
const seaId=i=>'S'+String(i+1).padStart(2,'0'),seaName=i=>(SEA[i]||[])[1]||'',seaFull=i=>seaId(i)+(seaName(i)?' · '+seaName(i):'');
/* a season with no art yet shows the last one that has it */
const seaArt=i=>SEA_ART[seaId(Math.min(i,SEA.length-1))];
/* the emblems are their own file in the release copy (parts.js): true when they are here; else they are asked for, and then() runs when they come (RANKED draws again, midfield shows them) */
function seaHas(then){if(SEA_ART.S01)return true;partGet('sea').then(k=>{if(k&&then)try{then()}catch(e){}});return false}
const seaCut=r=>r>500?500+Math.round((r-500)/2):r;
/* ----- the pictures ----- */
function seaText(s){return s.replace(/<text([^>]*)>([^<]*)<\/text>/g,(m,a,t)=>{const at=(k,d)=>{const q=a.match(new RegExp(' '+k+'="([^"]*)"'));return q?q[1]:d},T=SEA_GL[at('f')?'R':'U'],z=+at('font-size')/100,ls=+at('letter-spacing',0),sw=+at('stroke-width',0);
  let w=0;for(const c of t)w+=T[c][0]*z+ls;let x=+at('x')-w/2,o='';const y=+at('y');for(const c of t){if(T[c][1])o+=`<path transform="translate(${x.toFixed(2)} ${y}) scale(${z})" d="${T[c][1]}"/>`;x+=T[c][0]*z+ls}
  return`<g${a.replace(/ (x|y|f|font-size|letter-spacing|stroke-width)="[^"]*"/g,'')}${sw?` stroke-width="${(sw/z).toFixed(1)}"`:''}>${o}</g>`})}
/* painted on the grass: softer colour, 90% strong, grass cut through; S01 and S02 get a dark outline (the comic S03 has its own) */
function seaPaintF(i){const c=['#24140a','#0b1a2a'][Math.min(i,2)];
 return`<filter id="sept" x="0" y="0" width="320" height="180" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${c?`<feComponentTransfer in="SourceAlpha" result="t"><feFuncA type="linear" slope="8" intercept="-6"/></feComponentTransfer><feMorphology in="t" operator="dilate" radius="3" result="d"/><feFlood flood-color="${c}"/><feComposite in2="d" operator="in" result="o"/><feMerge result="s"><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>`:''}<feColorMatrix in="${c?'s':'SourceGraphic'}" type="saturate" values="1.02" result="a"/><feColorMatrix in="a" values="0.95 0 0 0 0  0 0.95 0 0 0.02  0 0 0.95 0 0  0 0 0 .9 0" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".55 .16" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.0 1.95" result="n"/><feComposite in="b" in2="n" operator="in"/></filter>`}
function seaSvg(i,k,vb,w,h,paint){const a=seaText(seaArt(i)[k]);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${paint?`<defs>${seaPaintF(i)}</defs><g filter="url(#sept)">${a}</g>`:a}</svg>`}
const seaSrc=s=>'data:image/svg+xml,'+encodeURIComponent(s);
/* the full-colour emblem as an <img> (its own document, so no id can clash); k = the rank 0-9 */
const seaVb=i=>i>=2?'24 -3 272 187':'40 0 240 165';
function seaImg(i,k,cls){if(!seaHas())return'';return`<img class="seaem${cls?' '+cls:''}" src="${seaSrc(seaSvg(i,k,seaVb(i),480,330))}" width="240" height="165" alt="${hmEsc(seaId(i)+' '+RK_RANKS[k][0]+' emblem')}" draggable="false">`}
/* the painted one: a canvas made once per season and rank; null while it loads, false when it can't be drawn (the usual midfield then) */
function seaPic(i,k){if(!seaHas())return null;const key=i+'|'+k,P=SEAD.p;if(P[key]!==undefined)return P[key];P[key]=null;
 try{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');g.drawImage(im,0,0,640,360);const h=document.createElement('canvas');h.width=SEA_W;h.height=SEA_H;const q=h.getContext('2d');q.imageSmoothingEnabled=true;try{q.imageSmoothingQuality='high'}catch(e){}q.drawImage(c,0,0,SEA_W,SEA_H);P[key]=h}catch(e){P[key]=false}};
  im.onerror=()=>{P[key]=false};im.src=seaSrc(seaSvg(i,k,'0 0 320 180',640,360,true))}catch(e){P[key]=false}
 return P[key]}
const SEA_W=204,SEA_H=115;   /* field pixels (12 a yard): 272 x 153 CSS px on an 844 x 390 phone, 17 yards wide */
/* this ranked game's emblem on the grass: [season, rank], or null (no season, before placement, MY RANKED TEAM picked another midfield) */
function seaMid(){try{if(!G||!G.rk||G.rk.pl)return null;const i=G.rk.sn!=null?G.rk.sn:seaIx();if(i<0||!rtGet().em)return null;return[i,rkRankIx(G.rk.r)]}catch(e){return null}}
const seaKey=()=>{const m=seaMid();return m?m.join('.'):''};
{const m0=flMidGet;flMidGet=function(){const m=seaMid();if(m){const p=seaPic(m[0],m[1]);if(p)return 5;if(p===null)return 0}return m0.apply(this,arguments)}}
function seaPaint(g){const m=seaMid(),p=m&&seaPic(m[0],m[1]);if(p)g.drawImage(p,Math.round(FLPW/2-SEA_W/2),Math.round(FLPH/2-SEA_H/2))}
/* ----- the season of the ranked record, the reset ----- */
const seaHeld=()=>{try{return!!(G&&G.rk&&!G.rkDone)||!!rkSaved()}catch(e){return false}};
function seaRoll(st){const i=seaIx();if(i<0||st.sn===i||(Number.isInteger(st.sn)&&st.sn>i)||seaHeld())return;
 const was=Number.isInteger(st.sn)?st.sn:-1,r0=st.r;st.sn=i;
 if(st.r!=null){if(i>0){st.r=seaCut(st.r);if(st.r!==r0)st.sh=null}st.pk=Math.max(st.pk|0,r0|0);st.sno={f:was,r0,r1:st.r}}   /* the rank shield belongs to the rank it was won at */
 rkSave();seaCloudSoon()}
{const l0=rkLoad;rkLoad=function(){const st=l0.apply(this,arguments);if(!SEAD.in){SEAD.in=1;try{seaRoll(st)}catch(e){}SEAD.in=0}return st}}
/* a finished game: the best rank of the season (a forfeit is not a finished game) */
{const a0=rkApply;rkApply=function(me,op,how){const h=SEAD.in;SEAD.in=1;let a;try{a=a0.apply(this,arguments);
   try{const st=rkLoad(),i=Number.isInteger(st.sn)?st.sn:seaIx();if(i>=0&&how!=='ff'){const b=st.sb=st.sb&&typeof st.sb==='object'?st.sb:{},k=rkRankIx(a.r1);if(!(b[i]>=k))b[i]=k;if(!Number.isInteger(st.sn))st.sn=i;rkSave();seaCloudSoon()}}catch(e){}}
  finally{SEAD.in=h}return a}}
{const g0=startGame;startGame=function(){const rk=RKD.arm;if(rk){const st=rkLoad();if(seaIx()>=0)rk.sn=Number.isInteger(st.sn)?st.sn:seaIx()}return g0.apply(this,arguments)}}   /* the emblem stays the one the game started with, also after RESUME */
/* ----- the cloud: se on the profile, and other people's ratings ----- */
function seaTxt(st){if(!Number.isInteger(st.sn))return null;const b=st.sb||{};return(st.sn+1)+';'+Object.keys(b).map(Number).filter(n=>n>=0&&n<999&&b[n]>=0&&b[n]<=9).sort((x,y)=>x-y).slice(-60).map(n=>(n+1)+':'+b[n]).join(',')}
function seaRead(t){if(typeof t!=='string'||!/^\d{1,3};(\d{1,3}:\d,?){0,60}$/.test(t))return null;const[a,b]=t.split(';'),o={sn:+a-1,sb:{}};for(const x of b.split(','))if(x){const[n,k]=x.split(':');o.sb[+n-1]=+k}return o}
/* the season a cloud profile's rating belongs to: what se says, or the season it was last written in */
const seaOf=p=>{const q=seaRead(p&&p.se);return Math.max(q?q.sn:-1,seaAt(+(p&&p.t)||0))};
/* a profile's rating as it is now: somebody who hasn't played since the season changed shows the reset one */
function seaR(p){const i=seaIx();return p&&p.g&&i>0&&seaOf(p)<i?seaCut(p.r):p?p.r:0}
function seaCloudSoon(){clearTimeout(SEAD.ct);SEAD.ct=setTimeout(()=>{seaCloud().catch(()=>{SEAD.no=1})},2500)}
async function seaCloud(){if(SEAD.no||!(typeof acEmail==='function'&&acEmail())||!FD.me)return;const se=seaTxt(rkLoad());if(!se||FD.me.se===se)return;const c=await fdConn();await c.ad.update('profiles/'+c.uid,{se,t:Date.now()});FD.me.se=se}   /* the rules without se refuse it: tried once a session, nothing else is touched */
{const s0=fdSync;fdSync=async function(c){const p=await s0.apply(this,arguments);try{const q=p&&seaRead(p.se);if(q){const st=rkLoad(),b=st.sb=st.sb||{};let ch=false;for(const n in q.sb)if(!(b[n]>=q.sb[n])){b[n]=q.sb[n];ch=true}if(ch)rkSave()}if(p&&seaIx()>=0)seaCloudSoon()}catch(e){}return p}}
/* ----- RANKED: the emblem in the big badge's place, the season under the rank ----- */
{const h0=rkHtml;rkHtml=function(){let s=h0.apply(this,arguments);try{const st=rkLoad(),i=seaIx();if(i<0||st.r==null)return s;if(!seaHas(()=>{if(scrOvOn('rk'))rkOpen()}))return s;const n=Number.isInteger(st.sn)?st.sn:i;   /* a game left from the old season: its season until it is settled */
  s=s.replace(/(<section class="rkc rkhero)("[^>]*>)<svg[\s\S]*?<\/svg>(<div class="rknm">[^<]*<\/div>)/,(m,a,b,c)=>a+' seah'+b+seaImg(n,rkRankIx(st.r))+c+`<div class="seasn">${hmEsc(seaFull(n))}</div>`)}catch(e){}return s}}
/* ----- the title card before a ranked kickoff (p2.js): it stands in for the opening strip, the pregame show and the coin toss; it goes on by itself, a tap goes sooner ----- */
function seaClear(){try{if(SEAD.el)SEAD.el.remove()}catch(e){}SEAD.el=null;SEAD.bn=null}
function seaCard(wind,go){if(seaIx()<0||!seaHas())return false;const m=seaMid();if(!m&&!(G&&G.rk&&!G.rk.pl&&seaIx()>=0))return false;
 const i=G.rk.sn!=null?G.rk.sn:seaIx(),r=G.rk.r,k=rkRankIx(r),col=RKBD.R[k+1],mine=G.first==='me',kick='<small>Receives the opening kick</small>';
 showBanner('RANKED','',3.6,()=>{seaClear();go()});G.bn.tdc=1;
 try{seaClear();const e=document.createElement('div');e.id='seac';e.setAttribute('role','status');
  e.innerHTML=`${seaImg(i,k)}<div class="seact"><div class="seacl">RANKED · ${hmEsc(seaId(i)+' '+seaName(i))}</div>
   <div class="seacr">${rtHelm(58)}<div><b>${hmEsc(S.name)}</b><span style="color:${col[2]}">${hmEsc(RK_RANKS[k][0])} ${r}</span>${mine?kick:''}</div></div><div class="seacv">VS</div>
   <div class="seacr">${rkBotHelm(r,58)}<div><b>${hmEsc(G.opp.name)}</b><span>Level ${rkLv(rkLevel(r))} bot</span>${mine?'':kick}</div></div>${wind?`<div class="seacw">${hmEsc(wind)}</div>`:''}<div class="seacg">Tap to start</div></div>`;
  e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();try{INP.skip()}catch(x){}});
  const a=$('app'),W0=a.clientWidth,H0=a.clientHeight;e.className=W0<H0?'seau':'';e.style.setProperty('--seh',H0+'px');a.appendChild(e);SEAD.el=e;SEAD.bn=G.bn;
  const lp=()=>{if(SEAD.el!==e)return;if(!G||G.bn!==SEAD.bn||G.mode!=='banner'){seaClear();return}requestAnimationFrame(lp)};requestAnimationFrame(lp)}catch(x){}
 return true}
document.addEventListener('keydown',e=>{if(SEAD.el&&(e.key===' '||e.key==='Enter')){e.preventDefault();e.stopPropagation();try{INP.skip()}catch(x){}}},true);
/* ----- a new season: one card on RANKED, once ----- */
function seaNewHtml(st){const n=st.sno,i=st.sn,b=st.sb||{},f=n.f>=0&&b[n.f]!=null?n.f:-1,ch=n.r1!==n.r0;
 return`<div class="rks seanw"><div class="seanb">${f>=0?`<div class="seank">${seaImg(f,b[f])}<p>${hmEsc(seaFull(f))}<br>Your best rank: <b>${hmEsc(RK_RANKS[b[f]][0])}</b>. The emblem is yours to keep.</p></div>`:`<div class="seank">${seaImg(i,rkRankIx(st.r))}</div>`}
  <div class="seank seanr"><div class="rklab">NEW SEASON</div><h1 class="mh">${hmEsc(seaFull(i))}</h1>
  <p>${ch?`Your rating moves halfway back to 500: <b>${n.r0}</b> to <b>${n.r1}</b>.`:`Your rating stays at <b>${n.r1}</b>.`} Your peak, unlocks and stats are kept.</p><p class="rksub">A season lasts 3 weeks. Your emblem follows your rank.</p>
  <button class="btn rkgo" data-sea="ok">CONTINUE</button></div></div></div>`}
function seaNew(re){const st=rkLoad();if(!st.sno||st.r==null||seaIx()<0)return;if(re!==1&&!SEA_ART.S01){partGet('sea').then(()=>{if(scrOvOn('rk'))seaNew(1)});return}   /* without the picture when it can't load */const e=scrOvMake('sean');e.innerHTML=seaNewHtml(st);scrOvShow('sean');const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){}}
function seaNewOk(){const st=rkLoad();delete st.sno;rkSave();scrOvHide('sean',true);const b=document.querySelector('#rk .rkgo');if(b)try{b.focus({preventScroll:true})}catch(x){}}
document.addEventListener('click',e=>{try{if(e.target.closest&&e.target.closest('[data-sea="ok"]'))seaNewOk()}catch(x){}});
{const o0=rkOpen;rkOpen=function(){const r=o0.apply(this,arguments);try{seaNew()}catch(e){}return r}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{SEAD,SEA,SEA_ART,seaSvg,seaSrc,seaImg,seaAt,seaIx,seaCut,seaR,seaTxt,seaRead,seaMid,seaPic,seaClear,flMidGetNow:()=>flMidGet(),rkLoadNow:()=>rkLoad()})}catch(e){}})}catch(e){}
