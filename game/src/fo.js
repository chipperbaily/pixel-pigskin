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
const foAt=(t,sel)=>{const w=foWd(t),at=k=>Math.min(sel[k],w[k].length-1),g=k=>w[k][at(k)];return MTE.deck(t,{helmet:g('helmet'),jersey:g('jersey'),pants:g('pants'),socks:g('socks'),gloves:w.gloves,shoes:w.shoes,outline:'#0b0b12'},at)};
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
function foPaintOne(e){const r=FO.reg[e.dataset.fo],c=e.querySelector('canvas');if(!r||!c)return;try{foPaint(c,foTU(r.a),foTU(r.b),!e.hasAttribute('data-nb'))}catch(x){quiet('fo:foPaintOne',x)}
 if(window.ResizeObserver&&!FO.seen.has(e)){FO.seen.add(e);if(!FO.ro)FO.ro=new ResizeObserver(es=>es.forEach(en=>{const el=en.target,cv=el.querySelector('canvas');if(cv&&(Math.floor(cv.clientWidth)!==cv._lw||Math.floor(cv.clientHeight)!==cv._lh)&&document.contains(el))foPaintOne(el)}));FO.ro.observe(e)}}
function foPaintAll(root){try{(root||document).querySelectorAll('.fop[data-fo]').forEach(foPaintOne)}catch(e){quiet('fo:foPaintAll',e)}}
/* the labels under the team names, after a pick */
function foRefresh(){try{if(UI.scr==='hub')NXT.paint();foPaintAll(document)}catch(e){quiet('fo:foRefresh',e)}}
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
/* ----- a team's uniform pick ----- */
function foSetSel(T,fn){
 if(T.kind==='rk'){const wd=czWd(T.t);fn(wd.sel,wd);rkuSave(rkuL());return}
 if(T.kind==='lg'){const wd=czWd(T.t);fn(wd.sel,wd);delete wd.au;if(S&&S.lnk&&S.std&&T.t.id===(S.stm|0))try{stdLookBack(S.std,S.lg);lnXMark(S)}catch(e){quiet('fo:foSetSel',e)}   /* v2.54: my uniform pick in a linked league goes into the record and to my team document */
  if(S&&S.std&&S.lg&&!S.lnk)try{stdLookTeam(S.std,S.lg,T.t.id|0)}catch(e){quiet('fo:foSetSel',e)}   /* v2.75: in a league on this phone the pick goes into the league record (it was only on the read-only view, so it was gone the next time the league loaded) */
  try{save()}catch(e){quiet('fo:foSetSel',e)}resetSprites()}
 else{const wd=foWd(T.t),s=Object.assign({},foSel(T));fn(s,wd);XH.ul[T.key]=s}}
/* BACK in LOOK (hm.js data-ret) */
function foBack(){const r=HOME.ret;HOME.ret=null;
 if(r==='next'){UI.hm=false;renderHub()}
 else{XH.cache={};HOME.tab='ex';HOME.del=null;if(r==='exhh'){UI.hm=true;show('menu')}else show('xex');renderHome()}}
/* ----- the SIM GAME result: FINAL, two team-color cards with the scores (WIN on the winner), the picture, the new record and place, the credits, CONTINUE. Only what the sim really makes: no box score, no player lines. ----- */
function foSimShow(o,win,tie,mp,op,cr,lbl){
 const L=S.lg,t=L.teams[L.me],ot=L.teams[o.id],r=L.rec[L.me],away=o.home===false,card=(x,n,s,w)=>`<div class="fsc" style="${hsVars(x.col)}"><b>${hmEsc(n)}</b><span class="big">${s}</span></div>`,po=S.phase==='playoff'&&!!lbl;   /* v3.37: no WIN badge on a card (it read as if the opponent's card was yours); the big word is MY result */
 const place=S.phase==='reg'&&!S.over&&S.week?lgRank(L.me)+' IN '+lgGrp(L,t):'';
 FO.reg.sim={a:{kind:'cl',u:()=>foUni(t,away)},b:{kind:'cl',u:()=>foUni(ot,!away)}};
 $('post').innerHTML=`<div class="fsim"><div class="sm">${sc(`${lbl} · SKIPPED · FINAL`)}</div><h1 class="fsh ${win?'fw':tie?'ft':'fl'}">${win?'WIN':tie?'TIE':'LOSS'}</h1><div class="sm">${sc(`${hmEsc(S.name)} ${mp} - ${op}`)}</div>
 <div class="fscs">${card(t,S.name,mp,win)}${card(ot,o.name,op,!win&&!tie)}</div>
 <div class="fop fosim" data-fo="sim" data-nb="1" aria-hidden="true"><canvas></canvas></div>
 ${(awNoteGame(o,mp,op,win,tie,''),awPostHtml(''))}
 <ul class="fres"><li><b>${sc(`RECORD`)}</b> ${hbRecP(L,L.me,r,po)}</li>${po?`<li><b>${sc(`PLAYOFFS`)}</b> ${sc(`${win?'WON':'LOST'} ${lbl} ${mp}-${op}`)}</li>`:''}${place?`<li><b>${sc(`PLACE`)}</b> ${sc(place)}</li>`:''}<li><b>${sc(`CREDITS`)}</b> +${cr}</li></ul>
 <div class="row">${awOn()?'<button class="btn alt" data-aws="game">SHARE</button>':''}<button class="btn" id="bPostGo">${S.over?'CONTINUE':'NEXT GAME'}</button></div></div>`;
 $('bPostGo').onclick=()=>{if(S.over)showSeasonEnd();else renderHub()};show('post');foPaintAll($('post'))}
