/* ---------- v6.02 (#608, clean-7) THE FRIEND GAME'S ROOM ----------
   Two players face off, one box in the middle. Waiting: the code, COPY LINK, SEND WITH AN APP, the friend is a shadow. He is there: KICK OFF (the host), or a line that the host kicks off (the guest).
   JOINING: the same page with JOIN; your name strip changes your uniform there (HOME, AWAY, your own), because both uniforms are fixed once you are in the room (firestore.rules). ol.js draws it, one name: RMP.
     RMP.lobby(d)  the room      RMP.join(pv)  before JOIN      RMP.nick(seat)  the friend's nickname when it is known, else ''      RMP.man(team, mine, flip)  a player      RMP.guest()  a plain friend      RMP.face(...)  two players and a box, for RANKED too ---------- */
const RMP=(()=>{
const up=s=>hmEsc(String(s||'').toUpperCase()),SW='<svg width="16" height="14" viewBox="0 0 16 14" fill="currentColor" aria-hidden="true"><path d="M0 4H10V1L15 5.200H0ZM16 10H6V13L1 8.800H16Z"/></svg>';
function nick(seat,d,room){try{d=d||OL.room;const u=d&&d.seats&&d.seats[seat]&&d.seats[seat].u,r=u&&(FD.list||[]).find(x=>x.uid===u);if(r)return r.nick;const s=FD.sent;if(OL.on&&s&&s.room===OL.code&&seat==='g'&&u)return s.n;return FD.jn&&FD.jn.room===(room||OL.code)&&seat==='h'?FD.jn.n:''}catch(e){return''}}
/* a team of the room; mine with all its parts when it is the one I wear now */
function roomMan(t,mine,flip,pose){let k=null;try{if(mine){const m=MTE.look('rk'),u=m.k.L[m.k.u];if(m.n.toUpperCase()===t.name.toUpperCase()&&u.jc===t.uni.jersey.main&&u.hc===t.uni.helmet.shell)k=m}
  if(!k)k=MTE.rec({id:0,name:t.name,col:t.col,uni:t.uni,two:true,wv:2},true);if(t.uni)MTE.lkMan(k,t.uni);if(!mine)k.num=54}catch(e){quiet('rmp:man',e);k=MTE.look('rk')}return MTE.man(k,pose||'b',300,flip)}
const strip=(t,l,sw)=>sw?`<button type="button" class="on" ${sw} aria-label="Change ${/ouni/.test(sw)?'their':'your'} uniform"><b>${up(t)}</b><small>${l} ${SW}</small></button>`:`<div><b>${up(t)}</b><small>${l}</small></div>`;
/* a name with an arrow on each side (SCRIMMAGE) */
const foot=x=>x.ar?`<section class="rms">${x.ar[0]}${strip(x.name,x.l,x.sw)}${x.ar[1]}</section>`:strip(x.name,x.l,x.sw);
/* THE FACE-OFF (also RANKED, rkl.js, and SCRIMMAGE, qpt.js): a = the left one, b = the right one (null = nobody yet): {man the player drawn, c the color behind him, name, l the small line, sw the attribute that changes his uniform, ar two arrow buttons}; box = the middle, top = the line on top, cls */
const face=(a,b,box,top,cls)=>`<div class="rmp ${cls||''}">${MTE.stand(a.c)}<div class="rmb">${MTE.stand(b?b.c:'#243058')}</div>
 <div class="rmm">${a.man}${foot(a)}</div><div class="rmm r">${b?b.man+foot(b):`<div class="rmq">${a.shade}<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><text x="100" y="66">?</text></svg></div>${strip('YOUR FRIEND','Not here yet')}`}</div>
 <div class="rmx">${box}</div>${top}</div>`.replace(/<svg (?=[^>]*viewBox="0 0 200 300")(?![^>]*preserve)/g,'<svg preserveAspectRatio="xMidYMax meet" ');
const page=(a,b,box,back)=>face(a,b,box,`<button type="button" class="kbt rml" data-ol="${back}"><i aria-hidden="true"></i>LEAVE</button><button type="button" class="kbt y rmh" data-ol="home">HOME</button>`);
/* the friend: his team's name when it has one of its own */
const pal=(t,own,c,n)=>({man:roomMan(t,false,true),c,name:own?t.name:n||'YOUR FRIEND',l:own?n?up(n):'YOUR FRIEND':'Ready'});
const even=s=>`<p class="rme">Even teams, ${(s&&s.q)||90}-second quarters</p>`,msg=t=>`<p id="olmsg" class="rmg" data-c="rmg" role="status">${OL.msg&&OL.msg.t?`<span class="${OL.msg.bad?'bad':'good'}">${hmEsc(OL.msg.t)}</span>`:t||''}</p>`;
const worn=()=>{const t=MTE.look('rk'),u=t.k.L[t.k.u];return hmEsc(u.n)+' UNIFORM'};
function lobby(d){const host=OL.seat==='h',o=host?'g':'h',h=olTeam(OL.seat),there=!!(d.teams&&d.teams[o]),f=there?olTeam(o):null,n=nick(o),ver=there?olVerHtml(d):'';let box;
 if(!there)box=`<small>Your game code</small><strong>${hmEsc(OL.code)}</strong><button type="button" class="stgo" data-ol="copy">COPY LINK</button>${navigator.share?'<button type="button" class="stb" data-ol="share">SEND WITH AN APP</button>':''}${fdLobbyHtml()}${msg(hmEsc(fdLobbyLine())||'Waiting for your friend...')}`;
 else if(ver)box=`<h2>VS</h2>${ver}${msg()}`;
 else box=`<h2>VS</h2>${host?`<h3 class="ok">${n?up(n)+' IS':'YOUR FRIEND IS'} HERE</h3><button type="button" class="stgo" data-ol="start">KICK OFF</button>`:`<h3>You're in!</h3><p>Waiting for ${n?`<b>${up(n)}</b>`:'your friend'} to kick off</p>`}${even(d.settings)}${msg()}`;
 const co=k=>olCol(d.teams[k].c).c;return page({man:roomMan(h,true),shade:f?'':roomMan(h,true,true),c:co(OL.seat),name:h.name,l:worn()},f&&pal(f,olNm(d.teams[o].n)!=='MY TEAM',co(o),n),box,'rmleave')}
function join(pv){const t=pv.d.teams.h,c=olCol(t.c),n=nick('h',pv.d,pv.code),nm=olNm(t.n),f={name:nm==='MY TEAM'?n||'FRIEND':nm,col:c,uni:olWear(t)},m=olMe(),me={name:m.n,col:m.c,uni:olWear(m)};
 return page({man:roomMan(me,true),c:me.col.c,name:me.name,l:worn(),sw:MTE.look('rk').k.L.length>1?'data-ol="uni"':''},pal(f,nm!=='MY TEAM',c.c,n),`<h2>VS</h2><h3><b>${n?up(n):'Your friend'}</b> wants to play</h3><button type="button" class="stgo" data-ol="joingo">JOIN</button>${even(pv.d.settings)}${msg()}`,'back')}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RMP})}catch(e){quiet('rmp:start',e)}});
return{lobby,join,nick,face,man:roomMan,guest:()=>roomMan({name:'FRIEND',col:{c:'#0f7f86',d:'#ffffff'},uni:null},false,false,'w').replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}})();
