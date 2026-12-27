/* ---------- v2.53 part B: the FACE-OFF PICTURE, the TEAM SHEET and the SIM GAME result ----------
   foPaint draws the picture the game's own way: a turf with a line of scrimmage, three players a side facing each other (a lineman in a 3-point stance at the line, two in a 2-point ready stance behind him), made with the game's figures (figPv) in each team's CHOSEN uniform, sharp at the device pixel ratio.
   It is used by HOME, NEXT GAME (hb.js), EXHIBITION (xh.js) and the SIM GAME result (foSimShow). On NEXT GAME and EXHIBITION each half of the picture is a button that opens the TEAM SHEET: the uniform for this game (HOME / AWAY / WHITE / your own, or a change to single parts), EDIT COLORS AND UNIFORMS (LOOK on that team), DONE.
   The locker room is gone: foDress does what its first look at a team did (a team with no look yet wears HOME at home, AWAY on the road), foPlay is PLAY GAME. Picks in a league are the team's wardrobe choice (wd.sel, saved like the locker's); an EXHIBITION pick is kept in memory (XH.ul) and put on the throwaway copy at kickoff. ---------- */
const FO={reg:{},sh:null,seen:new WeakSet(),ro:null};
const FO_TONE=[[0,1,2],[1,2,0]],FO_POS=[['ready',-27,-2.2],['ready',-15,0],['p3',-8.2,0]];
const foD=()=>Math.max(1,Math.min(3,Math.round(window.devicePixelRatio||1)));
function foTurf(x,w,h){
 x.fillStyle=FPAL.turf2;x.fillRect(0,0,w,h);const s=w/8;x.fillStyle=FPAL.turf;for(let i=1;i<8;i+=2)x.fillRect(Math.round(i*s),0,Math.ceil(s),h);
 const lw=Math.max(1,Math.round(w/420));x.fillStyle='rgba(255,255,255,.5)';for(let i=1;i<8;i++)if(i!==4)x.fillRect(Math.round(i*s),0,lw,h);
 x.fillStyle=FPAL.los;x.fillRect(Math.round(w/2)-lw,0,lw*2+1,h)}
/* the picture itself: ua = the left team's uniform (faces right), ub = the right team's (faces left) */
/* v2.71: how many px at the bottom of a picture are kept for the name strips (CSS token --res on the picture) */
const foRes=c=>{try{return Math.max(0,parseFloat(getComputedStyle(c.parentNode).getPropertyValue('--res'))||0)}catch(e){return 0}};
function foPaint(c,ua,ub,ball){try{
 const W=Math.floor(c.clientWidth),H0=Math.floor(c.clientHeight);if(W<40||H0<40||!ua||!ub)return false;
 const rs=foRes(c),H=Math.max(40,H0-rs);   /* v2.71: the bottom rs px are for the name strips: the figures stand above them */
 const d=foD();c.width=W*d;c.height=H0*d;c._lw=W;c._lh=H0;const x=c.getContext('2d');if(!x)return false;
 foTurf(x,W*d,H0*d);
 const bw=FG_W*SPR_SCALE,bh=FG_H*SPR_SCALE,z=Math.min(H*.85/bh,W/(2*(27+bw/2)+4)),sp=Math.max(1,Math.min(2.2,(W/2-8-bw/2*z)/(27*z))),R=Math.round(z*d*100)/100,mid=W/2,gy=H*.88;
 const L=[];
 [ua,ub].forEach((u,s)=>FO_POS.forEach(([pose,dx,dy],i)=>{const ax=Math.abs(dx)>10?Math.abs(dx)*sp:Math.abs(dx);L.push({u,pose,s,tone:FO_TONE[s][i],cx:mid+(s?1:-1)*ax*z,cy:gy+dy*z*.6})}));
 L.sort((p,q)=>p.cy-q.cy);
 x.fillStyle='rgba(0,0,0,.28)';
 L.forEach(f=>{x.beginPath();x.ellipse(f.cx*d,(f.cy+FGSH[2])*d,FGSH[0]*z*d,FGSH[1]*z*d,0,0,7);x.fill()});
 if(ball){x.fillStyle='#8a4b1e';x.beginPath();x.ellipse(mid*d,(gy-.6*z)*d,1.3*z*d,.75*z*d,0,0,7);x.fill()}
 L.forEach(f=>{const b=figPv(f.u,f.tone,f.pose,f.s?-1:1,R);x.drawImage(b.c,Math.round(f.cx*d-b.ax),Math.round(f.cy*d-b.ay))});
 return true}catch(e){return false}}
/* ----- uniforms ----- */
const foWd=t=>t.wd&&!(t.two&&t.wv!==2)?t.wd:czWd(Object.assign({},t));   /* a team's wardrobe, made on a copy when the team has none yet (the team itself is not touched) */
const foAt=(t,sel)=>{const w=foWd(t),g=k=>w[k][Math.min(sel[k],w[k].length-1)];return{helmet:g('helmet'),jersey:g('jersey'),pants:g('pants'),socks:g('socks'),gloves:w.gloves,shoes:w.shoes,outline:'#0b0b12'}};
const foSelDef=(t,away)=>{if(t.wd)return Object.assign({},t.wd.sel);const v=!t.uni&&away?1:0;return{helmet:v,jersey:v,pants:v,socks:v}};
const foUni=(t,away,pick)=>pick?foAt(t,pick):(t.wd||t.uni)?rkuU(t,lgUni(t)):defaultUni(t.col,away);
function foDressT(t,away){const a=away?1:0;if(!t.wd&&!t.uni){czWd(t);const s=t.wd.sel;s.helmet=s.jersey=s.pants=s.socks=a;t.wd.au=a}
 else if(t.wd&&t.wd.au!==undefined&&t.wd.au!==a){const s=t.wd.sel,w=t.wd;for(const k of['helmet','jersey','pants','socks'])s[k]=Math.min(a,(w[k]||[0]).length-1);w.au=a}}   /* v3.37: a wardrobe the game dressed itself (au) follows the schedule: home or away again each week, until the player picks a look (foSetSel clears au) */   /* what the locker room did on its first look at a team */
function foDress(){try{if(!S||!S.lg||S.sbx)return;const L=S.lg,t=L.teams[L.me],o=lgNextOpp(),ot=L.teams[o.id];foDressT(ot,o.home!==false);foDressT(t,o.home===false)}catch(e){quiet('fo:foDress',e)}}
function foPlay(){foDress();startGame()}
/* a picture side: T = {kind:'lg'|'xh'|'cl', t, away, name, role, key, u} */
const foSel=T=>T.kind==='lg'||T.kind==='rk'?(T.t.wd?T.t.wd.sel:foSelDef(T.t,T.away)):(XH.ul[T.key]||foSelDef(T.t,T.away));
const foTU=T=>T.kind==='cl'?(typeof T.u==='function'?T.u():T.u):T.kind==='xh'?foUni(T.t,T.away,XH.ul[T.key]):foUni(T.t,T.away);
function foWear(T){try{if(T.kind==='cl')return '';const wd=foWd(T.t),sel=foSel(T),u=czUnis(wd).find(u=>CZ_C.every(([k])=>sel[k]===Math.min(u.i,wd[k].length-1)));return u?u.n:'MIXED'}catch(e){return ''}}
const foSub=(T,short)=>short?(T.role?T.role+' · ':'')+foWear(T):(T.role?T.role+' · ':'')+(T.kind==='cl'?'':foWear(T));
const foAria=T=>T.name+', '+(T.role?T.role.toLowerCase()+', ':'')+(T.kind==='cl'?'':foWear(T).toLowerCase()+' uniform, tap to change');   /* v2.71: the long text is for screen readers only */
/* ----- markup: the picture, with two halves that are buttons (tap = the sheet) or plain names; id names the registry entry that gives the picture its teams ----- */
function foHtml(id,a,b,tap){
 FO.reg[id]={a,b};
 const half=(T,s)=>tap&&T.kind!=='cl'?`<button type="button" class="fob ${s?'r':'l'}" data-fot="${id}:${s}"><span class="fst"><b>${hmEsc(T.name)}</b><small>${hmEsc(foSub(T))}</small></span></button>`:`<div class="fob ${s?'r':'l'}"><span class="fst"><b>${hmEsc(T.name)}</b><small>${hmEsc(T.role||'')}</small></span></div>`;
 return`<div class="fop fres" data-fo="${id}"><canvas aria-hidden="true"></canvas>${half(a,0)}${half(b,1)}</div>`}   /* v3.37: the "Tap a team to change it" line is for the EXHIBITION only (a league game's teams cannot be changed) */   /* v2.71: the strip keeps one short line; the cue is one line under the picture */
/* the same with an arrow at each lower corner of each half (EXHIBITION): the name strip opens the sheet. v2.71: the strip is the NEXT GAME one; the long text is the aria-label and a short line under the picture says "Tap a team to change it" */
function foHtmlArrows(id,a,b){
 FO.reg[id]={a,b};
 const half=(T,s,k)=>`<div class="fob fx ${s?'r':'l'}"><button type="button" class="fn" data-fot="${id}:${s}" data-fs="1" aria-label="${hmEsc(foAria(T))}"><span class="fst"><b>${hmEsc(T.name)}</b><small>${hmEsc(foSub(T,1))}</small></span></button><button type="button" class="fa fp" data-xh="${k}-1" aria-label="Previous team">&lt;</button><button type="button" class="fa fq" data-xh="${k}1" aria-label="Next team">&gt;</button></div>`;
 return`<div class="fop fres fxr" data-fo="${id}"><canvas aria-hidden="true"></canvas>${half(a,0,'a')}${half(b,1,'b')}</div>`}
/* v2.71: a team name that has a word too wide for its strip gets a smaller type (14, then 13, 12, 11, 10 px) instead of being cut or broken mid-word */
function foFitNames(root){try{(root||document).querySelectorAll('.fob b').forEach(b=>{b.style.fontSize='';if(!b.clientWidth)return;for(const px of[13,12,11,10]){if(b.scrollWidth<=b.clientWidth+1)break;b.style.fontSize=px+'px'}})}catch(e){quiet('fo:foFitNames',e)}}
function foPaintOne(e){const r=FO.reg[e.dataset.fo],c=e.querySelector('canvas');if(!r||!c)return;foFitNames(e);try{foPaint(c,foTU(r.a),foTU(r.b),!e.hasAttribute('data-nb'))}catch(x){quiet('fo:foPaintOne',x)}
 if(window.ResizeObserver&&!FO.seen.has(e)){FO.seen.add(e);if(!FO.ro)FO.ro=new ResizeObserver(es=>es.forEach(en=>{const el=en.target,cv=el.querySelector('canvas');if(cv&&(Math.floor(cv.clientWidth)!==cv._lw||Math.floor(cv.clientHeight)!==cv._lh)&&document.contains(el))foPaintOne(el)}));FO.ro.observe(e)}}
function foPaintAll(root){try{(root||document).querySelectorAll('.fop[data-fo]').forEach(foPaintOne)}catch(e){quiet('fo:foPaintAll',e)}}
/* the labels under the team names, after a pick */
function foRefresh(){try{document.querySelectorAll('.fop[data-fo]').forEach(e=>{const r=FO.reg[e.dataset.fo];if(!r)return;e.querySelectorAll('[data-fot] small').forEach(sm=>{const bt=sm.closest('[data-fot]'),s=+bt.dataset.fot.split(':')[1];const T=s?r.b:r.a;sm.textContent=foSub(T,bt&&bt.dataset.fs);if(bt&&bt.dataset.fs)bt.setAttribute('aria-label',foAria(T))})});foPaintAll(document)}catch(e){quiet('fo:foRefresh',e)}}
/* ----- the HOME picture: the last league's team against another team of that league (the next opponent when that league is open), or two built-in colors ----- */
const FOH={k:null,u:null};
function foHomeU(){
 try{const last=hsLastIdx(rdVis());
  if(last){const live=S&&S.id===last.id&&S.lg&&!S.sbx,k=last.id+'|'+(last.upd||0)+'|'+(live?'live':'');if(FOH.k===k&&FOH.u)return FOH.u;
   const d=live?S:parseSave(lsGet(SLOT+last.id)),L=d&&(d.lg||(d.std?stdView(d):null));
   if(L&&L.teams&&L.teams.length>1){const me=L.me|0,t=L.teams[me];let oi=(me+1)%L.teams.length;if(live){try{oi=lgNextOpp().id}catch(e){quiet('fo:foHomeU',e)}}
    const u=[foUni(t,false),foUni(L.teams[oi],true)];FOH.k=k;FOH.u=u;return u}}}catch(e){quiet('fo:foHomeU',e)}
 return[defaultUni(COLORS[0]),defaultUni(COLORS[Math.min(3,COLORS.length-1)],true)]}
function foHomeHtml(){FO.reg.home={a:{kind:'cl',u:()=>foHomeU()[0]},b:{kind:'cl',u:()=>foHomeU()[1]}};return`<div class="fop fotl" data-fo="home" aria-hidden="true"><canvas></canvas></div>`}
/* ----- NEXT GAME: my team and the next opponent in the picture; in a league each half opens the sheet ----- */
function foHub(o,L){
 if(L){const t=L.teams[L.me],ot=L.teams[o.id],away=o.home===false;try{foDressT(t,away);foDressT(ot,!away)}catch(e){quiet('fo:foHub',e)}   /* v3.37: the picture and the labels follow the schedule (home or away) */
  return foHtml('next',{kind:'lg',t,away,name:t.name,role:'YOU',who:'YOUR TEAM.',sub:L.name+' · '+hbRecP(L,L.me,L.rec[L.me],poMine())},{kind:'lg',t:ot,away:!away,name:o.name,role:hbRecP(L,o.id,L.rec[o.id],poMine()),who:'OPPONENT.',sub:L.name+' · '+hbRecP(L,o.id,L.rec[o.id],poMine())},true)}
 return foHtml('next',{kind:'cl',name:S.name,role:'YOU',u:()=>hbUni('me',o)||defaultUni(myC())},{kind:'cl',name:o.name,role:'OPPONENT',u:()=>hbUni('op',o)||defaultUni(o.cobj,true)},false)}
/* ----- the sheet ----- */
const FO_FOC='button,input,[tabindex]:not([tabindex="-1"])';
function foHost(){let h=$('fosh');if(!h){h=document.createElement('div');h.id='fosh';$('view').appendChild(h);h.addEventListener('click',foShClick);h.addEventListener('keydown',foShKey)}
 const pr=FO.sh&&FO.sh.T.kind==='rk'?$('rku'):$('view');if(pr&&h.parentNode!==pr)pr.appendChild(h);return h}   /* v5.66 (#409): over the ranked page, which is an overlay */
function foOpen(id,s,op){const r=FO.reg[id];if(!r)return;const T=s?r.b:r.a;if(T.kind==='cl')return;
 if(T.kind==='lg')foDressT(T.t,T.away);
 FO.sh={T,id,s,op:op||document.activeElement,parts:FO.sh?FO.sh.parts:false};foShDraw();
 const f=foHost().querySelector('[data-first]');if(f)try{f.focus({preventScroll:true})}catch(e){quiet('fo:foOpen',e)}}
function foClose(){const sh=FO.sh;FO.sh=null;const h=$('fosh');if(h)h.innerHTML='';foRefresh();
 if(sh&&sh.op&&document.contains(sh.op))try{sh.op.focus({preventScroll:true})}catch(e){quiet('fo:foClose',e)}}
function foShDraw(){const sh=FO.sh;if(!sh)return;const T=sh.T,t=T.t,wd=foWd(t),sel=foSel(T),uns=czUnis(wd),h=foHost();
 const canEdit=T.kind==='lg'?!(S&&S.lnk)||!!(S.lnk.l2&&T.t.id===(S.stm|0)):T.kind==='rk'||T.kind==='xh'&&!!T.ed;   /* v2.98: a linked league (layout 2) can edit MY team only */
 const on=u=>CZ_C.every(([k])=>sel[k]===Math.min(u.i,wd[k].length-1));
 h.innerHTML=`<div class="czbg" data-fox="bg"><div class="czsheet fosheet" role="dialog" aria-modal="true" aria-label="Uniform for ${hmEsc(t.name)}">
 <div class="hsc fotc" style="${hsVars(t.col)}"><span class="hst">${hmEsc(t.name)}</span><span class="hsl">${sc(`${hmEsc(T.sub||'')}`)}</span></div>
 <p class="sm fonote">${sc(`${hmEsc(T.who||'')} PICK THE UNIFORM FOR THIS GAME.`)}</p>
 <canvas class="fo1" id="fo1" aria-hidden="true"></canvas>
 <div class="seg" role="group" aria-label="Uniform">${uns.map(u=>`<button type="button" class="sb ${on(u)?'on':''}" data-fox="u:${u.i}" aria-pressed="${on(u)}">${hmEsc(u.n)}</button>`).join('')}</div>
 <div class="row"><button type="button" class="btn xs alt" data-fox="parts" aria-expanded="${sh.parts}">${sh.parts?'HIDE UNIFORM PARTS':'CHANGE UNIFORM PARTS'}</button></div>
 ${sh.parts?CZ_C.map(([k,l])=>{const i=sel[k],n=wd[k].length,it=wd[k][Math.min(i,n-1)];return`<div class="up"><b style="width:4.5em">${l}</b><button type="button" class="btn xs alt" data-fox="p:${k}:-1">&lt;</button><span style="flex:1;text-align:center">${hmEsc(it.n||i+1)} <span class="sm">${i+1}/${n}</span></span><button type="button" class="btn xs alt" data-fox="p:${k}:1">&gt;</button></div>`}).join(''):''}
 <div class="row fobtn">${canEdit?'<button type="button" class="btn alt" data-fox="edit">EDIT COLORS AND UNIFORMS</button>':''}<button type="button" class="btn" data-fox="x" data-first="1">DONE</button></div></div></div>`;
 foOne()}
function foOne(){const c=$('fo1');if(!c||!FO.sh)return;const T=FO.sh.T,u=foTU(T),d=foD(),W=Math.floor(c.clientWidth),H=Math.floor(c.clientHeight);if(W<20||H<20)return;
 c.width=W*d;c.height=H*d;const x=c.getContext('2d');if(!x)return;const z=Math.min(H*.9/(FG_H*SPR_SCALE),W*.9/(FG_W*SPR_SCALE)),R=Math.round(z*d*100)/100,face=FO.sh.s?-1:1;
 x.clearRect(0,0,c.width,c.height);x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(W/2*d,(H*.9+FGSH[2]*z)*d,FGSH[0]*z*d,FGSH[1]*z*d,0,0,7);x.fill();
 const b=figPv(u,0,'ready',face,R);x.drawImage(b.c,Math.round(W/2*d-b.ax),Math.round(H*.9*d-b.ay))}
function foSetSel(T,fn){
 if(T.kind==='rk'){const wd=czWd(T.t);fn(wd.sel,wd);rkuSave(rkuL());const w=$('rkuw');if(w)w.innerHTML=rkuWarn(rkuL());return}
 if(T.kind==='lg'){const wd=czWd(T.t);fn(wd.sel,wd);delete wd.au;if(S&&S.lnk&&S.std&&T.t.id===(S.stm|0))try{stdLookBack(S.std,S.lg);lnXMark(S)}catch(e){quiet('fo:foSetSel',e)}   /* v2.54: my uniform pick in a linked league goes into the record and to my team document */
  if(S&&S.std&&S.lg&&!S.lnk)try{stdLookTeam(S.std,S.lg,T.t.id|0)}catch(e){quiet('fo:foSetSel',e)}   /* v2.75: in a league on this phone the pick goes into the league record (it was only on the read-only view, so it was gone the next time the league loaded) */
  try{save()}catch(e){quiet('fo:foSetSel',e)}resetSprites()}
 else{const wd=foWd(T.t),s=Object.assign({},foSel(T));fn(s,wd);XH.ul[T.key]=s}}
function foShClick(e){const b=e.target.closest('button,.czbg');if(!b||!FO.sh)return;const v=b.dataset.fox;if(b.classList.contains('czbg')&&e.target!==b)return;
 if(v==='x'||v==='bg')return foClose();
 const T=FO.sh.T;
 if(v==='parts'){FO.sh.parts=!FO.sh.parts;foShDraw();foShFocus('[data-fox="parts"]')}
 else if(v==='edit')foEdit();
 else if(v&&v[0]==='u'){const i=+v.split(':')[1];foSetSel(T,(s,wd)=>{CZ_C.forEach(([k])=>{s[k]=Math.max(0,Math.min(i,wd[k].length-1))})});foShDraw();foRefresh();foShFocus('[data-fox="'+v+'"]')}
 else if(v&&v[0]==='p'){const p=v.split(':'),k=p[1];foSetSel(T,(s,wd)=>{const n=wd[k].length;s[k]=(Math.min(s[k],n-1)+ +p[2]+n)%n});foShDraw();foRefresh();foShFocus('[data-fox="'+v+'"]')}}
function foShFocus(q){try{const e=$('fosh').querySelector(q);if(e)e.focus({preventScroll:true})}catch(x){quiet('fo:foShFocus',x)}}
function foShKey(e){if(!FO.sh)return;if(e.key==='Escape'){e.preventDefault();foClose();return}
 if(e.key==='Tab'){const f=[...$('fosh').querySelectorAll('.czsheet '+FO_FOC)].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}
/* EDIT COLORS AND UNIFORMS: LOOK on that team in that league, with a button that comes back to this screen */
function foEdit(){const sh=FO.sh;if(!sh)return;const T=sh.T,id=sh.id;FO.sh=null;const h=$('fosh');if(h)h.innerHTML='';
 if(T.kind==='rk')rkuEdit(T.t.id,'rku');
 else if(T.kind==='lg'){try{save()}catch(e){quiet('fo:foEdit',e)}UI.hm=false;HOME.cz={src:S.id,team:T.t.id};HOME.tab='cz';HOME.ret='next';HOME.del=null;show('look');renderHome()}
 else{const home=!!UI.hm;HOME.cz={src:XH.src,team:T.t.id,cat:'helmet'};HOME.tab='cz';HOME.ret=home?'exhh':'exh';HOME.del=null;show(home?'menu':'look');renderHome()}}
/* BACK in LOOK (hm.js data-ret) */
function foBack(){const r=HOME.ret;HOME.ret=null;
 if(r==='rku'||r==='rt'){rkuBack(r);return}
 if(r==='next'){UI.hm=false;renderHub()}
 else{XH.cache={};HOME.tab='ex';HOME.del=null;if(r==='exhh'){UI.hm=true;show('menu')}else show('xex');renderHome()}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fot]');if(!b)return;const p=b.dataset.fot.split(':');foOpen(p[0],+p[1],b)});
/* ----- the SIM GAME result: FINAL, two team-color cards with the scores (WIN on the winner), the picture, the new record and place, the credits, CONTINUE. Only what the sim really makes: no box score, no player lines. ----- */
function foSimShow(o,win,tie,mp,op,cr,lbl){
 const L=S.lg,t=L.teams[L.me],ot=L.teams[o.id],r=L.rec[L.me],away=o.home===false,card=(x,n,s,w)=>`<div class="fsc" style="${hsVars(x.col)}"><b>${hmEsc(n)}</b><span class="big">${s}</span></div>`,po=S.phase==='playoff'&&!!lbl;   /* v3.37: no WIN badge on a card (it read as if the opponent's card was yours); the big word is MY result */
 const place=S.phase==='reg'&&!S.over&&S.week?lgRank(L.me)+' IN '+lgGrp(L,t):'';
 FO.reg.sim={a:{kind:'cl',u:()=>foUni(t,away)},b:{kind:'cl',u:()=>foUni(ot,!away)}};
 $('post').innerHTML=`<div class="fsim"><div class="sm">${sc(`${lbl} · SIM GAME · FINAL`)}</div><h1 class="fsh ${win?'fw':tie?'ft':'fl'}">${win?'WIN':tie?'TIE':'LOSS'}</h1><div class="sm">${sc(`${hmEsc(S.name)} ${mp} - ${op}`)}</div>
 <div class="fscs">${card(t,S.name,mp,win)}${card(ot,o.name,op,!win&&!tie)}</div>
 <div class="fop fosim" data-fo="sim" data-nb="1" aria-hidden="true"><canvas></canvas></div>
 ${(awNoteGame(o,mp,op,win,tie,''),awPostHtml(''))}
 <ul class="fres"><li><b>${sc(`RECORD`)}</b> ${hbRecP(L,L.me,r,po)}</li>${po?`<li><b>${sc(`PLAYOFFS`)}</b> ${sc(`${win?'WON':'LOST'} ${lbl} ${mp}-${op}`)}</li>`:''}${place?`<li><b>${sc(`PLACE`)}</b> ${sc(place)}</li>`:''}<li><b>${sc(`CREDITS`)}</b> +${cr}</li></ul>
 <div class="row">${awOn()?'<button class="btn alt" data-aws="game">SHARE</button>':''}<button class="btn" id="bPostGo">${S.over?'CONTINUE':'NEXT GAME'}</button></div></div>`;
 $('bPostGo').onclick=()=>{if(S.over)showSeasonEnd();else renderHub()};show('post');foPaintAll($('post'))}
