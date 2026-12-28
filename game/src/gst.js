/* ---------- v6.04 (#614, clean-9) HALFTIME and GAME STATS, by Art's approved pictures ----------
   HALFTIME: the two players in this game's uniforms, the score with the points by quarter, one tip or none, who gets the ball, START 2ND HALF and STATS. Online the phone that waits sees the same page with a line where the button is.
   GAME STATS: the one page for halftime, after a game and the season's games (STATS > GAMES). TEAMS: four bars with what is counted for both teams, four tiles with what is counted for you only. YOUR PLAYERS: a row each.
   Nothing is made up: a number that was not kept is left out. One name: GST.
     GST.open(m)  the page     GST.now()  the game in G     GST.rec(r)  a kept box record (bx.js)     GST.half({tnl, tryl, wait})  the halftime page ---------- */
const GST=(()=>{
let M=null,tab='t';
const n=x=>Math.round(+x)||0,up=s=>hmEsc(String(s||'').toUpperCase()),pl=(v,w)=>v+' '+w+(v===1?'':w==='catch'?'es':'s'),yds=v=>pl(v,'yard'),fit=s=>s.replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ');
const lum=h=>{const q=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return q[0]*.3+q[1]*.59+q[2]*.11},hx=h=>/^#[0-9a-f]{6}$/i.test(h||'')?h:'#8fa3c8';
/* a team's color for its bars: the first of its two that shows on the dark panel */
const shade=c=>{const a=hx(c&&c.c),b=hx(c&&c.d);return lum(a)>=75?a:lum(b)>=75?b:PPTEAM.mix(a,'#ffffff',.45)};
function bars(a,b){let x=shade(a),y=shade(b);if([1,3,5].reduce((t,i)=>t+Math.abs(parseInt(x.slice(i,i+2),16)-parseInt(y.slice(i,i+2),16)),0)<90)y=x==='#8fa3c8'?'#ffc425':'#8fa3c8';return[x,y]}
/* the player rows, from lines [id, the 16 numbers of bx.js] */
function rows(L,name,tp){const o=[],x=(l,i)=>l[i]|0,add=(k,f,s,r)=>L.filter(f).sort((p,q)=>s(q)-s(p)).forEach(l=>o.push([k,name(l),...r(l)])),j=a=>a.filter(Boolean).join(', '),td=v=>v?v+' TD':'';
 add('Passing',l=>x(l,1),l=>x(l,3),l=>[yds(x(l,3)),j([`${x(l,2)} of ${x(l,1)}`,td(x(l,4)),x(l,5)?x(l,5)+' INT':''])]);
 add('Running',l=>x(l,7),l=>x(l,8),l=>[yds(x(l,8)),j([pl(x(l,7),'run'),td(x(l,9))])]);
 add('Catching',l=>x(l,10),l=>x(l,11),l=>[yds(x(l,11)),j([pl(x(l,10),'catch'),td(x(l,12))])]);
 add('Kicking',l=>x(l,14)||x(l,16),l=>x(l,13),l=>x(l,14)?[`${x(l,13)} of ${x(l,14)} FG`,x(l,16)?`Extra points ${x(l,15)} of ${x(l,16)}`:'']:[`${x(l,15)} of ${x(l,16)}`,'Extra points']);
 if(tp&&tp[1])o.push(['2-point try','',`${tp[0]} of ${tp[1]}`,'']);return o}
function now(){const st=G.st,o=G.ost||{},on=!!G.online,c=myC(),P=Object.entries(G.pl||{}),L=[],qb=st.hb&&typeof penQbLine==='function'?penQbLine():{comp:st.comp,att:st.att,yd:st.pyd,td:st.ptd,ints:st.ints};
 const ln=(nm,v)=>{let l=L.find(q=>q[0]===nm);if(!l){l=[nm].concat(Array(16).fill(0));L.push(l)}for(const i in v)l[i]+=n(v[i])};
 ln(S.names.qb||'QB',{1:qb.att,2:qb.comp,3:qb.yd,4:qb.td,5:qb.ints});if(st.hb&&st.hb.att)ln(plShow(st.hb.key),{1:st.hb.att,2:st.hb.comp,3:st.hb.yd,4:st.hb.td,5:st.hb.ints});
 for(const[k,v]of P)ln(plShow(k),{7:v.att,8:v.ruy,9:v.rtd,10:v.rec,11:v.recy,12:v.td});ln(S.names.k||'K',{13:st.fg[0],14:st.fg[1],15:st.xp[0],16:st.xp[1]});
 return{a:S.name,b:G.opp.name,ca:c,cb:G.oc,sa:G.me,sb:G.op,ot:!!G.ot,mine:1,q:[G.qs.me,G.qs.op],nq:G.ot?5:4,
  bars:on?[]:[['Total yards',n(st.pyd)+n(st.ryd),n(o.yd)],['Touchdowns',n(st.ptd)+n(st.rtd),n(o.td)],['Field goals',n(st.fg[0]),n(o.fg),`${n(st.fg[0])}/${n(st.fg[1])}`],['Turnovers',n(st.to),n(o.to)]],
  tiles:[[n(st.fdn),'First downs'],[n(st.pyd),'Passing yards'],[n(st.ryd),'Rushing yards'],[n(st.sacks),'Sacks taken']],rows:rows(L,l=>l[0],st.tp)}}
function gstRec(r){const tl=S&&S.std?S.std.teams:S&&S.lg?S.lg.teams:null,sw=r[3]===bxMe()&&bxMe()>=0&&r[2]!==r[3],i=sw?1:0,A=r[6][i],B=r[6][1-i],a=r[2+i],b=r[3-i],col=x=>{const t=tl&&x>=0?tl[x]:null;return t&&(t.col||t.lk)},g=x=>x>=0;
 return{a:bxTName(a,r),b:bxTName(b,r),ca:col(a)||myC(),cb:col(b)||{c:'#8fa3c8',d:'#ffffff'},sa:r[4+i],sb:r[5-i],ot:bxOT(r),mine:sw||a===bxMe()||bxMe()<0,sub:bxWkName(r),
  bars:[['Total yards',A[14],B[14]],['Touchdowns',A[15],B[15]],['Field goals',A[11],B[11],g(A[12])?`${A[11]}/${A[12]}`:''],['Turnovers',A[16],B[16]]].filter(x=>g(x[1])&&g(x[2])),
  tiles:[[A[0],'First downs'],[A[3],'Passing yards'],[A[7],'Rushing yards'],[A[9],'Sacks taken']].filter(x=>g(x[0])),rows:rows(r[7][i]||[],l=>bxPName(l[0]))}}
/* ----- GAME STATS ----- */
function gstHtml(){const m=M,T=(k,t)=>`<button type="button" class="frt${tab===k?' on':''}" data-gst="${k}" aria-pressed="${tab===k}">${t}</button>`,c=bars(m.ca,m.cb),ab=abPair(m.a,m.b);
 const side=(nm,s,k,w)=>`<div class="gsts${w?' w':''}"><i style="background:${k}"></i><p><b>${up(nm)}</b><strong>${s}</strong></p></div>`,q=(t,a,h)=>`<${h||'p'}><span>${t}</span>${Array.from({length:m.nq},(_,i)=>`<b>${a?a[i]||0:i<4?i+1:'OT'}</b>`).join('')}</${h||'p'}>`;
 const bar=x=>{const z=!x[1]&&!x[2],t=x[1]+x[2]||1,w=v=>z?50:Math.max(4,v/t*100);return`<div><p><b>${x[3]||x[1]}</b><span>${x[0]}</span><b>${x[2]}</b></p><div class="gstb" aria-hidden="true"><i style="flex:${w(x[1])};background:${z?'var(--kc-ln)':c[0]}"></i><i style="flex:${w(x[2])};background:${z?'var(--kc-ln)':c[1]}"></i></div></div>`};
 return`<div class="rkpg"><header class="rkh"><button type="button" class="kbt rkbk" data-gst="back"><i aria-hidden="true"></i>BACK</button><h1>GAME STATS</h1><span></span>${T('t','TEAMS')+T('p',m.mine?'YOUR PLAYERS':'PLAYERS')}</header>
 <div class="gstg"><section class="gstl">${m.sub?`<small>${sc(hmEsc(m.sub))}${m.ot?', overtime':''}</small>`:''}${side(m.a,m.sa,c[0],m.sa>=m.sb)}${side(m.b,m.sb,c[1],m.sb>=m.sa)}${m.q?`<div class="gstq">${q('Quarter',null)}${q(hmEsc(ab[0]),m.q[0])}${q(hmEsc(ab[1]),m.q[1])}</div>`:''}</section>
 ${tab==='t'?`<div class="gstr"><section class="gstv">${m.bars.length?m.bars.map(bar).join(''):`<p>${m.tiles.length?'Only your own offense is counted here.':'This game kept only its score.'}</p>`}</section>${m.tiles.length?`<div class="gstt">${m.tiles.map(t=>`<div><b>${t[0]}</b><small>${t[1]}</small></div>`).join('')}</div>`:''}</div>`
 :`<div class="gstp" tabindex="0">${m.rows.length?m.rows.map(r=>`<div><small>${r[0]}</small><b>${up(r[1])}</b><strong>${r[2]}</strong><span>${hmEsc(r[3])}</span></div>`).join(''):'<div class="no"><span>No player numbers for this game.</span></div>'}</div>`}</div></div>`}
function gstDraw(k){const e=scrOvMake('gst');e.innerHTML=gstHtml();const b=e.querySelector(k?`[data-gst="${k}"]`:'.frt.on');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function gstOpen(m){if(!m)return;M=m;tab='t';M.from=document.activeElement;scrOvShow('gst');gstDraw()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-gst]');if(!b)return;const a=b.dataset.gst;if(a==='now'){gstOpen(now());return}if(a!=='back'){tab=a;gstDraw(a);return}
 scrOvHide('gst',true);const f=M&&M.from;M=null;if(f&&f.isConnected)try{f.focus({preventScroll:true})}catch(x){/*fine: focus*/}}catch(x){quiet('gst:click',x)}});
document.addEventListener('keydown',e=>{try{if(e.key==='Escape'&&scrOvOn('gst')){e.preventDefault();e.stopImmediatePropagation();document.querySelector('#gst [data-gst=back]').click()}}catch(x){quiet('gst:key',x)}},true);
/* ----- HALFTIME ----- */
/* the two teams as they play now: the uniform of this game; the parts and the logo of the team it belongs to when its colors are the same ones */
function halfDress(k,name,col,u){const own=k&&u&&k.k.L.findIndex(q=>q.jc===u.jersey.main&&q.hc===u.helmet.shell);if(k&&own>=0){k.k=Object.assign({},k.k,{u:own});return k}
 if(!u)return k||MTE.mine();const t=MTE.rec({id:0,name,col,uni:u,two:true,wv:2},true);if(k&&k.lg>=0)t.lg=k.lg;return t}
function halfTeams(){const o=G.opp,L=S.lg&&S.lg.teams&&!G.exh?S.lg:null,oc={c:G.oc.c,d:G.oc.d||'#ffffff'};let a=null,b=null;
 try{a=G.rk||S.mt||G.online?MTE.look('rk'):L&&L.teams[L.me]?MTE.rec(L.teams[L.me],true):MTE.mine()}catch(e){quiet('gst:mine',e)}
 try{const x=L&&o.id!=null?L.teams.find(t=>t.id===o.id):null;b=x?MTE.rec(x,true):null}catch(e){quiet('gst:foe',e)}
 a=halfDress(a,S.name,myC(),uniOf('me'));b=halfDress(b,o.name,oc,uniOf('opp'));b.num=54;return[a,b]}
/* the one tip: the TRY line first; else what the other side saw or plans */
const cut=s=>{s=sc(hmEsc(String(s).trim()));return s.charAt(0).toUpperCase()+s.slice(1)};
function tip(tnl,tryl){if(tryl)return[cut(tryl.replace(/^\s*TRY:\s*/i,'').replace(/^TRY\s+/i,'Use ')),''];if(!tnl)return null;const m=/^([^:.]{3,30}):\s*(.+)$/.exec(tnl);if(!m)return[cut(tnl),''];return[/HALF/i.test(m[1])?'They have a new plan':cut(m[1]),cut(m[2])]}
function half(d){const[a,b]=halfTeams(),q=s=>`1st: ${n(G.qs[s][0])}, 2nd: ${n(G.qs[s][1])}`,x=tip(d.tnl,d.tryl),ball=G.first==='me'?`<b>${up(G.opp.name)}</b> get the ball`:'You get the ball',t=(nm,s,k,w)=>`<div${w?' class="w"':''}><b>${up(nm)}</b><strong>${s}</strong><small>${q(k)}</small></div>`;
 return`<div class="hft">${MTE.stand(a.c)}<div class="hfr">${MTE.stand(b.c)}</div><div class="hfm" aria-hidden="true">${fit(MTE.man(a,'b',300))}</div><div class="hfm r" aria-hidden="true">${fit(MTE.man(b,'b',300,true))}</div>
 <div class="hfx"><h1>HALFTIME</h1><section class="hfs">${t(S.name,G.me,'me',G.me>=G.op)}${t(G.opp.name,G.op,'op',G.op>=G.me)}</section><section class="hft1" role="status">${x?`<h2>${x[0]}</h2>${x[1]?`<p>${x[1]}</p>`:''}`:''}<p>${ball}</p></section>
 <div class="hfb">${d.wait?`<p>${d.wait}</p>`:'<button type="button" class="stgo" id="bHalf">START 2ND HALF</button>'}<button type="button" class="stb" data-gst="now">STATS</button></div>${d.more||''}</div></div>`}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{GST})}catch(e){quiet('gst:start',e)}});
return{open:gstOpen,now,rec:gstRec,half,html:m=>{M=m;return gstHtml()}}})();
