/* own names hidden (#556): 25 names stay in this file, 18 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let SEA_MS,seaT,seaTab,seaIx,seaRs,seaFull,seaLoad,seaHas,seaIdle,seaCut,seaImg,seaKey,seaPaint,seaHeld,seaTxt,seaR,seaCard,seaNewOk;
{seaTab=seaTab$;seaLoad=seaLoad$;seaHas=seaHas$;seaIdle=seaIdle$;seaImg=seaImg$;seaPaint=seaPaint$;seaTxt=seaTxt$;seaR=seaR$;seaCard=seaCard$;seaNewOk=seaNewOk$;
/* ---------- v5.72 (#430): RANKED SEASONS ----------
   A season lasts 3 weeks. Each has its own look, and each rank its own emblem in it. The emblem of your current rank is PAINTED at midfield in ranked games (p4-draw.js flBuild, midfield 5) and in full
   colour on RANKED, on the title card before a ranked kickoff, and on the new-season card.
   THE SEASONS ARE NOT IN THIS FILE: they are the folder seasons/ beside the page (D:\Pigskin\seasons\), so a new season, or a restart, needs no game version:
     seasons/current.json  {restart, seasons:[{id:"S01", name, start (UTC), art:"s01.json"}...]}      seasons/s01.json  {id, name, view, outline, letters, ranks:[10 SVG bodies]}
   How to add or restart one, and the check (node tests/seasoncheck.js): claude/pixel-pigskin-seasons-how-to.md. This file holds the RULES.
   LOADING: current.json is read after start-up and when RANKED or FRIENDS opens (at most every 10 minutes); the last good one stays on the phone (pixelPigskin.sea), so offline shows the season as last
   known. Only the art that is needed is read (this season's, and last season's for the new-season card), and kept in the cache the sounds use. The art is only ever drawn as a picture (an SVG in an
   <img>, which runs no code), so a season file can change looks and nothing else. No table yet, or none ever read: no seasons, everything as before them.
   A NEW SEASON: a rating above 500 moves halfway back to 500 (900 -> 700), once, however many were missed; 500 and below stays. Peak, unlocks, record and stats are kept. A ranked game in progress is
   finished (or forfeited) first, in the old season. The first season resets nothing. After the last listed season they go on every 3 weeks, numbered, with the last art, until the table says more.
   A RESTART (a higher restart number with a new S01 date): every season best is cleared and S01 starts again; the restart itself moves no rating.
   SAVED: with the ranked record on the phone: st.srs = the restart it belongs to, st.sn = the season it is in (0 = S01), st.sb = {season: best rank 0-9 after a finished game}, st.sno = the new-season
   card still to show. In the cloud profile: se = "season;season:rank,...", one short text; its season numbers count from 1, plus 50 for each restart. Looks and the ranked rating only: no play change. */
SEA_MS=21*864e5;const SEAD={in:0,p:{},no:0,ct:0,el:null,bn:null,tab:null,at:0,art:{},w:{}};
seaT=()=>typeof window!=='undefined'&&window.__SEANOW||Date.now();
/* a season table that makes sense, or null: [ {id, name, t0, art} ... ] in order, no two alike */
function seaTabOf(o){try{const L=o.seasons,rs=o.restart;if(!Number.isInteger(rs)||rs<1||rs>19||!Array.isArray(L)||!L.length||L.length>50)return null;let last=-Infinity;const out=[];
  for(let i=0;i<L.length;i++){const e=L[i],t0=Date.parse(e.start);if(e.id!=='S'+String(i+1).padStart(2,'0')||typeof e.name!=='string'||!/^[A-Z0-9 '&-]{1,24}$/.test(e.name)||!isFinite(t0)||t0<=last)return null;last=t0;out.push({id:e.id,name:e.name,t0,art:typeof e.art==='string'&&/^s\d\d(-[a-z0-9]{1,8})?\.json$/.test(e.art)?e.art:null})}
  return{rs,L:out}}catch(e){return null}}
/* the table in use: the tests' (window.__SEASONS = {cur, art, on}: used when on, or when __SEASTART moves S01; tests/seastub.js), else the last one read */
function seaTab$(){const w=typeof window!=='undefined'?window:{};if(w.__SEASONS||w.__SEASTART){if(!w.__SEASTART&&!w.__SEASONS.on)return null;const k=JSON.stringify([w.__SEASTART,w.__SEASONS&&w.__SEASONS.cur]);if(SEAD.tk!==k){SEAD.tk=k;const c=w.__SEASONS&&w.__SEASONS.cur;let t=c&&seaTabOf(c);if(w.__SEASTART){const a=Date.parse(w.__SEASTART);if(t)t.L.forEach((e,i)=>{e.t0=a+i*SEA_MS});else t={rs:1,L:[{id:'S01',name:'OPENING DRIVE',t0:a,art:null}]}}SEAD.tt=t}return SEAD.tt}
 if(!SEAD.tab&&!SEAD.rd){SEAD.rd=1;try{SEAD.tab=seaTabOf(JSON.parse(localStorage.getItem('pixelPigskin.sea')||'null'))}catch(e){quiet('sea:seaTab$',e)}}return SEAD.tab}
/* the season at a time: 0, 1, 2 ... or -1 before S01 (or with no table) */
function seaAt(t){const T=seaTab();if(!T)return-1;const L=T.L;let i=-1;while(i+1<L.length&&t>=L[i+1].t0)i++;return i<L.length-1?i:i+Math.floor((t-L[i].t0)/SEA_MS)}
seaIx=()=>seaAt(seaT());seaRs=()=>{const T=seaTab();return T?T.rs:1};
const seaId=i=>'S'+String(i+1).padStart(2,'0'),seaName=i=>{const T=seaTab(),e=T&&T.L[i];return e?e.name:''};seaFull=i=>seaId(i)+(seaName(i)?' · '+seaName(i):'');
/* the art file of a season: its own, or the last one before it that has any */
function seaFile(i){const T=seaTab();if(!T)return null;for(let k=Math.min(i,T.L.length-1);k>=0;k--)if(T.L[k].art)return T.L[k].art;return null}
const seaArt=i=>SEAD.art[seaFile(i)]||null;
/* an art file that makes sense, or null */
function seaArtOf(o){try{if(!Array.isArray(o.ranks)||o.ranks.length!==10||!o.ranks.every(x=>typeof x==='string'&&x.length<60000)||!/^-?\d+ -?\d+ \d+ \d+$/.test(o.view)||!(o.outline===null||/^#[0-9a-f]{6}$/.test(o.outline))||typeof o.letters!=='object')return null;return o}catch(e){return null}}
/* a file of the folder (packs.js pkGet); art files come from the cache first (a changed picture gets a new file name) */
const seaGet=(f,fresh)=>pkGet('seasons/'+f,fresh);
/* read current.json again (at most every 10 minutes); then() runs when the season changed by it */
function seaLoad$(then){if(typeof window==='undefined'||window.__SEASONS||window.__SEASTART||typeof fetch!=='function'||location.protocol==='file:')return Promise.resolve(false);if(SEAD.ld)return SEAD.ld.then(ch=>{if(ch&&then)then();return ch});if(Date.now()-SEAD.at<6e5)return Promise.resolve(false);
 return SEAD.ld=seaGet('current.json',true).then(o=>{const t=seaTabOf(o);if(!t)return false;SEAD.at=Date.now();const was=JSON.stringify(seaTab());SEAD.tab=t;try{localStorage.setItem('pixelPigskin.sea',JSON.stringify(o))}catch(e){/*fine: storage*/}return JSON.stringify(t)!==was}).catch(()=>false).then(ch=>{SEAD.ld=null;if(ch){SEAD.p={};if(then)try{then()}catch(e){quiet('sea:seaLoad$',e)}}return ch})}
/* is this season's art here? else it is asked for, and then() runs when it comes */
function seaHas$(i,then){const f=seaFile(i);if(!f)return false;if(SEAD.art[f])return true;const w=typeof window!=='undefined'&&window.__SEASONS;if(w&&w.art){SEAD.art[f]=seaArtOf(w.art[f]);return!!SEAD.art[f]}
 if(typeof fetch!=='function'||location.protocol==='file:')return false;
 const p=SEAD.w[f]||(SEAD.w[f]=seaGet(f,false).then(o=>{SEAD.art[f]=seaArtOf(o);return!!SEAD.art[f]}).catch(()=>false).then(k=>{delete SEAD.w[f];return k}));p.then(k=>{if(then)try{then(k)}catch(e){quiet('sea:seaHas$',e)}});return false}
/* after start-up: the table, then this season's art, so a phone that visited once shows it offline too */
function seaIdle$(){try{setTimeout(()=>{seaLoad().then(()=>{try{rkLoad()}catch(e){quiet('sea:seaIdle$',e)}setTimeout(()=>{if(seaIx()>=0)seaHas(seaIx())},5000)})},1500)}catch(e){quiet('sea:seaIdle$',e)}}
seaCut=r=>r>500?500+Math.round((r-500)/2):r;
/* ----- the pictures ----- */
function seaText(s,GL){return s.replace(/<text([^>]*)>([^<]*)<\/text>/g,(m,a,t)=>{const at=(k,d)=>{const q=a.match(new RegExp(' '+k+'="([^"]*)"'));return q?q[1]:d},T=GL[at('f')?'R':'U'],z=+at('font-size')/100,ls=+at('letter-spacing',0),sw=+at('stroke-width',0);
  let w=0;for(const c of t)w+=T[c][0]*z+ls;let x=+at('x')-w/2,o='';const y=+at('y');for(const c of t){if(T[c][1])o+=`<path transform="translate(${x.toFixed(2)} ${y}) scale(${z})" d="${T[c][1]}"/>`;x+=T[c][0]*z+ls}
  return`<g${a.replace(/ (x|y|f|font-size|letter-spacing|stroke-width)="[^"]*"/g,'')}${sw?` stroke-width="${(sw/z).toFixed(1)}"`:''}>${o}</g>`})}
/* painted on the grass: softer colour, 90% strong, grass cut through; a dark outline where the art file names one (the comic S03 has its own) */
function seaPaintF(c){
 return`<filter id="sept" x="0" y="0" width="320" height="180" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${c?`<feComponentTransfer in="SourceAlpha" result="t"><feFuncA type="linear" slope="8" intercept="-6"/></feComponentTransfer><feMorphology in="t" operator="dilate" radius="3" result="d"/><feFlood flood-color="${c}"/><feComposite in2="d" operator="in" result="o"/><feMerge result="s"><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>`:''}<feColorMatrix in="${c?'s':'SourceGraphic'}" type="saturate" values="1.02" result="a"/><feColorMatrix in="a" values="0.95 0 0 0 0  0 0.95 0 0 0.02  0 0 0.95 0 0  0 0 0 .9 0" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".55 .16" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.0 1.95" result="n"/><feComposite in="b" in2="n" operator="in"/></filter>`}
function seaSvg(i,k,vb,w,h,paint){const A=seaArt(i),a=seaText(A.ranks[k],A.letters);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${paint?`<defs>${seaPaintF(A.outline)}</defs><g filter="url(#sept)">${a}</g>`:a}</svg>`}
const seaSrc=s=>'data:image/svg+xml,'+encodeURIComponent(s);
/* the full-colour emblem as an <img> (its own document, so no id can clash); k = the rank 0-9 */
function seaImg$(i,k,cls){if(!seaHas(i))return'';return`<img class="seaem${cls?' '+cls:''}" src="${seaSrc(seaSvg(i,k,seaArt(i).view,480,330))}" width="240" height="165" alt="${hmEsc(seaId(i)+' '+RK_RANKS[k][0]+' emblem')}" draggable="false">`}
/* the painted one: a canvas made once per season and rank; null while it loads, false when it can't be drawn (the usual midfield then) */
function seaPic(i,k){if(!seaHas(i))return SEAD.w[seaFile(i)]?null:false;const key=i+'|'+k,P=SEAD.p;if(P[key]!==undefined)return P[key];P[key]=null;
 try{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');g.drawImage(im,0,0,640,360);const h=document.createElement('canvas');h.width=SEA_W;h.height=SEA_H;const q=h.getContext('2d');q.imageSmoothingEnabled=true;try{q.imageSmoothingQuality='high'}catch(e){quiet('sea:onload',e)}q.drawImage(c,0,0,SEA_W,SEA_H);P[key]=h}catch(e){P[key]=false}};
  im.onerror=()=>{P[key]=false};im.src=seaSrc(seaSvg(i,k,'0 0 320 180',640,360,true))}catch(e){P[key]=false}
 return P[key]}
const SEA_W=204,SEA_H=115;   /* field pixels (12 a yard): 272 x 153 CSS px on an 844 x 390 phone, 17 yards wide */
/* this ranked game's emblem on the grass: [season, rank], or null (no season, before placement, MY RANKED TEAM picked another midfield) */
function seaMid(){try{if(!G||!G.rk||G.rk.pl)return null;const i=G.rk.sn!=null?G.rk.sn:seaIx();if(i<0||!rtGet().em)return null;return[i,rkRankIx(G.rk.r)]}catch(e){return null}}
seaKey=()=>{const m=seaMid();return m?m.join('.'):''};
{const m0=flMidGet;flMidGet=function(){const m=seaMid();if(m){const p=seaPic(m[0],m[1]);if(p)return 5;if(p===null)return 0}return m0.apply(this,arguments)}}
function seaPaint$(g){const m=seaMid(),p=m&&seaPic(m[0],m[1]);if(p)g.drawImage(p,Math.round(FLPW/2-SEA_W/2),Math.round(FLPH/2-SEA_H/2))}
/* ----- the season of the ranked record, the reset ----- */
seaHeld=()=>{try{return!!(G&&G.rk&&!G.rkDone)||!!rkSaved()}catch(e){return false}};
function seaRoll(st){const i=seaIx();if(i<0)return;const rs=seaRs(),old=Number.isInteger(st.sn)&&(st.srs||1)!==rs;if(!old&&(st.sn===i||Number.isInteger(st.sn)&&st.sn>i)||seaHeld())return;
 if(old){st.sb={};delete st.sn}st.srs=rs;   /* a restart: the bests go, and this counts as before S01 */
 const was=Number.isInteger(st.sn)?st.sn:-1,r0=st.r;st.sn=i;
 if(st.r!=null){if(i>0){st.r=seaCut(st.r);if(st.r!==r0)st.sh=null}st.pk=Math.max(st.pk|0,r0|0);st.sno={f:was,r0,r1:st.r}}   /* the rank shield belongs to the rank it was won at */
 rkSave();seaCloudSoon()}
{const l0=rkLoad;rkLoad=function(){const st=l0.apply(this,arguments);if(!SEAD.in){SEAD.in=1;try{seaRoll(st)}catch(e){quiet('sea:rkLoad',e)}SEAD.in=0}return st}}
/* a finished game: the best rank of the season (a forfeit is not a finished game) */
{const a0=rkApply;rkApply=function(me,op,how){const h=SEAD.in;SEAD.in=1;let a;try{a=a0.apply(this,arguments);
   try{const st=rkLoad(),i=Number.isInteger(st.sn)?st.sn:seaIx();if(i>=0&&how!=='ff'){const b=st.sb=st.sb&&typeof st.sb==='object'?st.sb:{},k=rkRankIx(a.r1);if(!(b[i]>=k))b[i]=k;if(!Number.isInteger(st.sn)){st.sn=i;st.srs=seaRs()}rkSave();seaCloudSoon()}}catch(e){quiet('sea:rkApply',e)}}
  finally{SEAD.in=h}return a}}
{const g0=startGame;startGame=function(){const rk=RKD.arm;if(rk){const st=rkLoad();if(seaIx()>=0)rk.sn=Number.isInteger(st.sn)?st.sn:seaIx()}return g0.apply(this,arguments)}}   /* the emblem stays the one the game started with, also after RESUME */
/* ----- the cloud: se on the profile, and other people's ratings ----- */
function seaTxt$(st){if(!Number.isInteger(st.sn)||(st.srs||1)!==seaRs())return null;const b=st.sb||{},o=50*(seaRs()-1)+1;return(st.sn+o)+';'+Object.keys(b).map(Number).filter(n=>n>=0&&n<50&&b[n]>=0&&b[n]<=9).sort((x,y)=>x-y).map(n=>(n+o)+':'+b[n]).join(',')}
/* {rs, sn, sb}: the bests of its own restart only */
function seaRead(t){if(typeof t!=='string'||!/^\d{1,3};(\d{1,3}:\d,?){0,60}$/.test(t))return null;const[a,b]=t.split(';'),q=+a-1;if(q<0)return null;const rs=Math.floor(q/50),o={rs:rs+1,sn:q%50,sb:{}};for(const x of b.split(','))if(x){const[n,k]=x.split(':');if(Math.floor((+n-1)/50)===rs)o.sb[(+n-1)%50]=+k}return o}
/* the season a cloud profile's rating belongs to: what se says, or the season it was last written in. From an older restart: as before S01. From a newer one than this phone knows: as it is */
const seaOf=p=>{const q=seaRead(p&&p.se),rs=seaRs();if(q&&q.rs>rs)return Infinity;return Math.max(q&&q.rs===rs?q.sn:-1,seaAt(+(p&&p.t)||0))};
/* a profile's rating as it is now: somebody who hasn't played since the season changed shows the reset one */
function seaR$(p){const i=seaIx();return p&&p.g&&i>0&&seaOf(p)<i?seaCut(p.r):p?p.r:0}
function seaCloudSoon(){clearTimeout(SEAD.ct);SEAD.ct=setTimeout(()=>{seaCloud().catch(()=>{SEAD.no=1})},2500)}
async function seaCloud(){if(SEAD.no||!(typeof acEmail==='function'&&acEmail())||!FD.me)return;const se=seaTxt(rkLoad());if(!se||FD.me.se===se)return;const c=await fdConn();await c.ad.update('profiles/'+c.uid,{se,t:Date.now()});FD.me.se=se}   /* the rules without se refuse it: tried once a session, nothing else is touched */
{const s0=fdSync;fdSync=async function(c){const p=await s0.apply(this,arguments);try{const q=p&&seaRead(p.se);if(q&&q.rs===seaRs()){const st=rkLoad(),b=st.sb=st.sb||{};let ch=false;for(const n in q.sb)if(!(b[n]>=q.sb[n])){b[n]=q.sb[n];ch=true}if(ch)rkSave()}if(p&&seaIx()>=0)seaCloudSoon()}catch(e){quiet('sea:fdSync',e)}return p}}
/* ----- RANKED: the season's name under the rank. v5.80 (#495, owner: "use the ranked emblems for the ranked home page, not the season ones"): the big picture is the RANK badge again; the season's emblem is on the title card, at midfield, on the new-season card and in MY RANKED TEAM > FIELD ----- */
{const h0=rkHtml;rkHtml=function(){let s=h0.apply(this,arguments);try{const st=rkLoad(),i=seaIx();if(i<0||st.r==null)return s;const n=Number.isInteger(st.sn)?st.sn:i;   /* a game left from the old season: its season until it is settled */
  seaHas(n);   /* its art comes in now, for the title card */
  s=s.replace(/(<section class="rkc rkhero"[^>]*>[\s\S]*?<div class="rknm">[^<]*<\/div>)/,(m,a)=>a+`<div class="seasn">${hmEsc(seaFull(n))}</div>`)}catch(e){quiet('sea:rkHtml',e)}return s}}
/* ----- the title card before a ranked kickoff (p2.js): it stands in for the opening strip, the pregame show and the coin toss; it goes on by itself, a tap goes sooner ----- */
function seaClear(){try{if(SEAD.el)SEAD.el.remove()}catch(e){quiet('sea:seaClear',e)}SEAD.el=null;SEAD.bn=null}
function seaCard$(wind,go){if(seaIx()<0||!seaHas(G&&G.rk&&G.rk.sn!=null?G.rk.sn:seaIx()))return false;const m=seaMid();if(!m&&!(G&&G.rk&&!G.rk.pl&&seaIx()>=0))return false;
 const i=G.rk.sn!=null?G.rk.sn:seaIx(),r=G.rk.r,k=rkRankIx(r),col=RKBD.R[k+1],mine=G.first==='me',kick='<small>Receives the opening kick</small>';
 showBanner('RANKED','',3.6,()=>{seaClear();go()});G.bn.tdc=1;
 try{seaClear();const e=document.createElement('div');e.id='seac';e.setAttribute('role','status');
  e.innerHTML=`${seaImg(i,k)}<div class="seact"><div class="seacl">RANKED · ${hmEsc(seaId(i)+' '+seaName(i))}</div>
   <div class="seacr">${rtHelm(58)}<div><b>${hmEsc(S.name)}</b><span style="color:${col[2]}">${hmEsc(RK_RANKS[k][0])} ${r}</span>${mine?kick:''}</div></div><div class="seacv">VS</div>
   <div class="seacr">${rkBotHelm(r,58)}<div><b>${hmEsc(G.opp.name)}</b><span>${rkBotT(rkLevel(r))}</span>${mine?'':kick}</div></div>${wind?`<div class="seacw">${hmEsc(wind)}</div>`:''}<div class="seacg">Tap to start</div></div>`;
  e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();try{INP.skip()}catch(x){quiet('sea:on pointerdown',x)}});
  const a=$('app'),W0=a.clientWidth,H0=a.clientHeight;e.className=W0<H0?'seau':'';e.style.setProperty('--seh',H0+'px');a.appendChild(e);SEAD.el=e;SEAD.bn=G.bn;
  const lp=()=>{if(SEAD.el!==e)return;if(!G||G.bn!==SEAD.bn||G.mode!=='banner'){seaClear();return}requestAnimationFrame(lp)};requestAnimationFrame(lp)}catch(x){quiet('sea:seaCard$',x)}
 return true}
document.addEventListener('keydown',e=>{if(SEAD.el&&(e.key===' '||e.key==='Enter')){e.preventDefault();e.stopPropagation();try{INP.skip()}catch(x){quiet('sea:on keydown',x)}}},true);
/* ----- a new season: one card on RANKED, once ----- */
function seaNewHtml(st){const n=st.sno,i=st.sn,b=st.sb||{},f=n.f>=0&&b[n.f]!=null?n.f:-1,ch=n.r1!==n.r0;
 return`<div class="rks seanw"><div class="seanb">${f>=0?`<div class="seank">${seaImg(f,b[f])}<p>${hmEsc(seaFull(f))}<br>Your best rank: <b>${hmEsc(RK_RANKS[b[f]][0])}</b>. The emblem is yours to keep.</p></div>`:`<div class="seank">${seaImg(i,rkRankIx(st.r))}</div>`}
  <div class="seank seanr"><div class="rklab">NEW SEASON</div><h1 class="mh">${hmEsc(seaFull(i))}</h1>
  <p>${ch?`Your rating moves halfway back to 500: <b>${n.r0}</b> to <b>${n.r1}</b>.`:`Your rating stays at <b>${n.r1}</b>.`} Your peak, unlocks and stats are kept.</p><p class="rksub">A season lasts 3 weeks. Your emblem follows your rank.</p>
  <button class="btn rkgo" data-sea="ok">CONTINUE</button></div></div></div>`}
function seaNew(re){const st=rkLoad();if(!st.sno||st.r==null||seaIx()<0)return;const b0=st.sb||{},need=[st.sn].concat(st.sno.f>=0&&b0[st.sno.f]!=null?[st.sno.f]:[]).filter(n=>!seaHas(n));   /* wait for the pictures, once; without them when they can't load */
 if(re!==1&&need.some(n=>SEAD.w[seaFile(n)])){Promise.all(need.map(n=>SEAD.w[seaFile(n)])).then(()=>{if(scrOvOn('rk'))seaNew(1)});return}
 const e=scrOvMake('sean');e.innerHTML=seaNewHtml(st);scrOvShow('sean');const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('sea:seaNew',x)}}
function seaNewOk$(){const st=rkLoad();delete st.sno;rkSave();scrOvHide('sean',true);const b=document.querySelector('#rk .rkgo');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('sea:seaNewOk$',x)}}
document.addEventListener('click',e=>{try{if(e.target.closest&&e.target.closest('[data-sea="ok"]'))seaNewOk()}catch(x){quiet('sea:on click',x)}});
{const o0=rkOpen;rkOpen=function(){const r=o0.apply(this,arguments);try{seaNew();seaLoad(()=>{if(scrOvOn('rk'))rkOpen()})}catch(e){quiet('sea:rkOpen',e)}return r}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{SEAD,seaTab,seaTabOf,seaFile,seaHas,seaLoad,seaSvg,seaSrc,seaImg,seaAt,seaIx,seaCut,seaR,seaTxt,seaRead,seaMid,seaPic,seaClear,flMidGetNow:()=>flMidGet(),rkLoadNow:()=>rkLoad()})}catch(e){quiet('sea:start',e)}})}catch(e){quiet('sea:start',e)}
}
