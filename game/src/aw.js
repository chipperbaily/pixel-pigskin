/* ----- v3.47 AWARDS, MILESTONES, SHARE CARD, RIVALRY WEEK (src/aw.js).
   STATS RULE (owner, Dec 2): only hand-played games have player stats. Nothing here writes or invents a player stat: player awards read the box scores
   of the games played by hand (bx.js), league awards read scores and records that every team already has.
   STORE: S.aw (in the league's own save, so the .bak, backup codes and copies carry it) = {
     v:1, sea:[{s,rec,res,mvp,ps,ru,rc,none,lg:{best,off,def,imp}}]   one row per finished season (awards are made once, at season end)
     ms:[{k,s,w}]   milestones, once per league (k = AW_MS key, s = season, w = the week or round name)
     st: the win streak now, lw: {id: wins} last season's regular-season wins of every team (for MOST IMPROVED), ser: {oppId:[w,l,t]} all-time series,
     rvS: the season a no-division rivalry game was played (once a season), tl: the last season won }
   A linked (cloud) league keeps its history in the league's cloud documents, which this code does not write: in a linked league none of this runs. ----- */
const AW={nw:[],pog:'',rv:null,card:null};   /* nw = milestones reached by the game just finished (for its final screen), rv = the rivalry note of that game */
const awOn=()=>!!(S&&S.lg&&!S.lnk&&!S.sbx);
function awS(){if(!S.aw||S.aw.v!==1){S.aw={v:1,sea:[],ms:[],st:0,lw:null,ser:{},rvS:-1,tl:-1,ll:-1};awSeedSer();awKnow(S)}return S.aw}
/* v6.98: a league whose awards begin in the middle (left a friends' league, an account league kept on this phone): what my team did before isn't a 'first' any more ('first win' came in season 2 after a 12-2 season).
   kn = the milestones that are over or that nobody can know: they aren't told. The league's book has every season's records and champions; the games only of this season */
function awKnow(s){try{const A=s&&s.aw,L=s&&s.std;if(!A||A.v!==1||!L)return;const me=s.stm|0,H=(L.hist||[]).filter(h=>h.s>=1),R=(L.res||[]).filter(r=>r.h===me||r.a===me).map(r=>r.h===me?r.sc:[r.sc[1],r.sc[0]]);if(!H.length&&!R.length)return;
 const K=new Set(A.kn||[]),add=(k,c)=>{if(c)K.add(k)},rec=h=>h.st&&h.st[me]||[0,0,0],won=H.filter(h=>h.ch===me).map(h=>h.s);if(L.po&&L.po.ch===me&&!won.includes(L.ssn))won.push(L.ssn);
 let st=0,mx=0;for(const g of R){st=g[0]>g[1]?st+1:0;mx=Math.max(mx,st)}A.st=st;
 const any=H.some(h=>rec(h)[0]>0)||R.some(g=>g[0]>g[1]);add('win1',any);add('upset',any);add('shut',H.length||R.some(g=>!g[1]&&g[0]));add('str4',H.length||mx>=4);add('berth',H.length||L.po);add('pow',H.length||L.po);
 add('title',won.length);add('b2b',won.some(y=>won.includes(y-1)));add('unb',H.some(h=>rec(h)[0]>0&&!rec(h)[1]));if(won.length)A.tl=Math.max(A.tl,...won);
 const l=H.find(h=>h.s===L.ssn-1);if(l&&l.st){A.lw={};l.st.forEach((r,i)=>{A.lw[i]=r[0]|0})}A.kn=[...K]}catch(e){quiet('aw:awKnow',e)}}
/* the series so far: this season's results (the stored ones) when the record starts */
function awSeedSer(){try{const L=LG(),A=S.aw;(L.res||[]).forEach((r,w)=>{if(!r)return;const o=lgOpp(w,L.me);if(o<0)return;const s=A.ser[o]||(A.ser[o]=[0,0,0]);s[r[0]==='W'?0:r[0]==='L'?1:2]++})}catch(e){quiet('aw:awSeedSer',e)}}
const awSerTxt=id=>{const s=(awS().ser[id]||[0,0,0]);return s[0]+'-'+s[1]+(s[2]?'-'+s[2]:'')};
/* ----- player of the game: the best line of this game's real box score ----- */
/* v = the 16 numbers after the id: 0 passAtt 1 passCmp 2 passYds 3 passTD 4 passInt 5 sacked 6 rushAtt 7 rushYds 8 rushTD 9 rec 10 recYds 11 recTD */
const awScore=v=>{const n=i=>v[i]|0;return n(2)/10+6*n(3)-4*n(4)+(n(7)+n(10))/10+6*(n(8)+n(11))+.5*n(9)};
const awTds=v=>(v[3]|0)+(v[8]|0)+(v[11]|0);
function awLineTxt(v){const n=i=>v[i]|0,p=[];
 if(n(0)){p.push(n(1)+'/'+n(0)+', '+n(2)+' yds');if(n(3))p.push(n(3)+' TD');if(n(4))p.push(n(4)+' INT')}
 else if(n(9)>=n(6)&&n(9)){p.push(n(9)+' rec, '+n(10)+' yds');if(n(11))p.push(n(11)+' TD');if(n(6))p.push(n(7)+' rush yds')}
 else if(n(6)){p.push(n(6)+' car, '+n(7)+' yds');if(n(8))p.push(n(8)+' TD');if(n(9))p.push(n(9)+' rec, '+n(10)+' yds')}
 if(n(0)){if(n(8))p.push(n(8)+' rush TD');if(n(11))p.push(n(11)+' rec TD')}return p.join(', ')}   /* v4.53 (#127 24): a QB's own runs read 'rush TD' (was 'TD run/catch') */
function awPogOf(lines,teamTd){let b=null;
 for(const l of lines||[]){const v=l.slice(1),s=awScore(v);if(!b||s>b.s+1e-9||(Math.abs(s-b.s)<1e-9&&awTds(v)>awTds(b.v)))b={id:l[0],v,s}}
 if(!b||(!teamTd&&b.s<5))return'';
 return'Player of the game: '+String(bxPName(b.id)).toUpperCase()+' · '+awLineTxt(b.v)}
function awPog(){try{if(!G||G.mode!=='over')return'';const st=G.st||{};return awPogOf(bxPlayers(),(st.ptd|0)+(st.rtd|0)>0)}catch(e){return''}}
/* ----- ratings (for "a win against a team rated higher") ----- */
function awRat(id){try{const r=lgRt(id);return(+r.off+ +r.def)/2}catch(e){return 0}}
/* ----- milestones: one table; test(c) gets the game's facts ----- */
const AW_MS=[
 {k:'win1',t:'first win',f:c=>c.win},
 {k:'upset',t:'first win against a better team',f:c=>c.win&&c.oR>c.mR+.05},
 {k:'shut',t:'first shutout',f:c=>c.op===0&&c.mp>0},
 {k:'p40',t:'40 points in a game',f:c=>c.mp>=40},
 {k:'str4',t:'4-game winning streak',f:c=>c.str>=4},
 {k:'berth',t:'first playoff berth',f:c=>c.berth},
 {k:'pow',t:'first playoff win',f:c=>c.po&&c.win},
 {k:'title',t:'first title',f:c=>c.title},
 {k:'b2b',t:'back-to-back titles',f:c=>c.title&&c.tl===c.s-1},
 {k:'unb',t:'undefeated regular season',f:c=>c.unb},
 {k:'py300',t:'300 passing yards in a game',f:c=>c.hand&&c.pyd>=300},
 {k:'ry100',t:'100 rushing yards by one player',f:c=>c.hand&&c.ry1>=100},
 {k:'ptd4',t:'4 TD passes in a game',f:c=>c.hand&&c.ptd>=4}];
const awMsT=k=>{const m=AW_MS.find(x=>x.k===k);return m?m.t:k};
/* lgAfterGame calls this BEFORE the result is recorded (pre) and AFTER (post). Returns the extra credits (rivalry win). */
function awPre(){if(!awOn())return null;try{const L=LG(),o=lgNextOpp();return{oid:o.id,lbl:lgLabel(),s:S.season,po:S.phase==='playoff',rv:awRvOf(o.id),wk:S.week,lbl0:S.phase==='reg'?'Week '+(S.week+1):String(lgLabel())}}catch(e){return null}}
function awPost(pre,win,tie,mp,op,src){AW.nw=[];AW.rv=null;AW.tst=0;AW.wk='';if(!pre||!awOn())return 0;let extra=0;try{
 AW.wk=pre.po?String(pre.lbl):'Week '+(pre.wk+1)+' of '+lgCfg(LG()).games;
 const A=awS(),L=LG(),hand=src!=='sim'&&!!G&&G.mode==='over';
 A.st=win?A.st+1:0;if(!win&&!tie)A.ll=pre.oid;   /* the team I lost to most recently (any season) */
 const s=A.ser[pre.oid]||(A.ser[pre.oid]=[0,0,0]);s[win?0:tie?2:1]++;
 if(pre.rv){if(win)extra=CR_EARN.rival;if(pre.rv.nodiv)A.rvS=pre.s;AW.rv={win,ser:awSerTxt(pre.oid),name:L.teams[pre.oid].name}}
 const rec=L.rec[L.me]||{},regEnd=!pre.po&&(S.phase==='playoff'||S.over==='missed'||S.over==='champ'||S.over==='elim');
 let pyd=0,ptd=0,ry1=0;if(hand){const st=G.st||{};pyd=st.pyd|0;ptd=st.ptd|0;try{for(const l of bxPlayers())ry1=Math.max(ry1,l[8]|0)}catch(e){quiet('aw:awPost',e)}}
 const c={win:!!win,mp,op,oR:awRat(pre.oid),mR:awRat(L.me),str:A.st,po:pre.po,berth:regEnd&&S.phase==='playoff',title:S.over==='champ',tl:A.tl,s:pre.s,unb:regEnd&&!(rec.l|0)&&(rec.w|0)>0,hand,pyd,ptd,ry1};
 for(const m of AW_MS)if(!A.ms.some(x=>x.k===m.k)&&!(A.kn||[]).includes(m.k)&&m.f(c)){A.ms.push({k:m.k,s:pre.s,w:pre.lbl0});AW.nw.push(m.t)}
 if(c.title)A.tl=pre.s}catch(e){quiet('aw:awPost',e)}
 return extra}
/* ----- rivalry week ----- */
/* the second meeting this season with a division rival; in a league whose schedule has no second meetings (or no divisions): the team I lost to most recently (often last season, since an 8-team, 7-game season meets each team once), at most once a season */
function awRvOf(oid){try{if(!awOn()||S.phase!=='reg'||oid==null||oid<0)return null;const L=LG(),A=awS(),me=L.me,cf=lgCfg(L),w=S.week;
 const met=[];for(let i=0;i<w;i++)if(lgOpp(i,me)===oid)met.push(i);
 const div=cf.dv>1&&L.teams[me].div===L.teams[oid].div&&L.teams[me].conf===L.teams[oid].conf;
 let rep=false;for(let i=0;i<L.sched.length&&!rep;i++){const o=lgOpp(i,me);for(let j=i+1;j<L.sched.length;j++)if(lgOpp(j,me)===o&&o>=0){rep=true;break}}
 if(rep&&cf.dv>1)return div&&met.length===1?{oid,nodiv:false}:null;
 if(A.rvS===S.season)return null;
 return A.ll===oid&&!met.length?{oid,nodiv:true}:null}catch(e){return null}}
function awRvBanner(){try{if(!awOn()||S.phase!=='reg'||S.over)return'';const o=lgNextOpp();if(!awRvOf(o.id))return'';
 return`<div class="awrv" role="note"><b>RIVALRY WEEK</b> · Series ${awSerTxt(o.id)}</div>`}catch(e){return''}}
/* ----- the final screen lines (played and simmed) ----- */
function awPostHtml(pog){let h='';
 if(pog)h+=`<p class="awpog">${hmEsc(pog)}</p>`;
 if(AW.rv)h+=`<p class="awrvl">${AW.rv.win?'Rivalry win +2 credits · ':'Rivalry week · '}Series ${AW.rv.ser}</p>`;
 for(const t of AW.nw)h+=`<p class="awms">Milestone: ${hmEsc(t)}</p>`;
 if(AW.nw.length&&!AW.tst){AW.tst=1;{const t='Milestone: '+AW.nw.filter(Boolean).join(', ');setTimeout(()=>{if(!document.querySelector('#post .psms'))awToast(t)},60)}}   /* the toast once per game */
 return h}
function awToast(t){try{let e=document.getElementById('awt');if(!e){e=document.createElement('div');e.id='awt';e.className='awt';e.setAttribute('role','status');document.body.appendChild(e)}
 e.textContent=t;e.classList.add('on');clearTimeout(awToast.t);awToast.t=setTimeout(()=>{e.classList.remove('on');awToast.t=setTimeout(()=>{try{e.remove()}catch(x){quiet('aw:awToast',x)}},400)},4000)}catch(e){quiet('aw:awToast',e)}}   /* v3.56: about 4 s, then the element goes (it stays listed under HISTORY) */
/* ----- season awards: made once at season end, kept in S.aw.sea ----- */
function awFinishTxt(){const L=LG();if(S.over==='champ')return'champion';if(S.over==='missed')return'missed the playoffs';
 try{const R=L.poRes||[],tot=S.std&&S.std.shape?stdRoundsOf(S.std.shape):lgCfg(L).rnd.length;let lr=-1;
  for(const g of R)for(const [a,b,pa,pb] of g.games){if(g.r===tot-1&&g.games.length>1&&a!==L.champ&&b!==L.champ)continue;if((a===L.me&&pa<pb)||(b===L.me&&pb<pa))lr=Math.max(lr,g.r)}
  if(lr<0)return R.some(g=>g.games.some(([a,b])=>a===L.me||b===L.me))?'won the conference':'eliminated';return lr===tot-1?'lost final':lr===tot-2?'lost semifinal':'lost '+String(lgCfg(L).rnd[lr]||'round '+(lr+1)).toLowerCase()}catch(e){return'eliminated'}}
function awSeason(){if(!awOn())return null;const A=awS(),L=LG(),s=S.season;let row=A.sea.find(x=>x.s===s);if(row)return row;
 const r=L.rec[L.me]||{},rec=(r.w|0)+'-'+(r.l|0)+(r.t?'-'+r.t:'');row={s,rec,res:awFinishTxt()};
 try{const se=bxSeason(S.id,bxMe()),P=se.P,ids=Object.keys(P);
  if(!se.T.g||!ids.length)row.none=1;
  else{const best=(f,min)=>{let b=null;for(const id of ids){const v=P[id].v,x=f(v);if(x>(min||0)&&(!b||x>b.x))b={id,x,v}}return b};
   const nm=id=>String(bxPName(id)).toUpperCase();
   const m=best(awScore);if(m)row.mvp=nm(m.id);
   const ps=best(v=>v[2]|0);if(ps)row.ps=nm(ps.id)+' · '+(ps.v[2]|0)+' yds, '+(ps.v[3]|0)+' TD';
   const ru=best(v=>v[7]|0);if(ru)row.ru=nm(ru.id)+' · '+(ru.v[7]|0)+' yds, '+(ru.v[8]|0)+' TD';
   const rc=best(v=>v[10]|0);if(rc)row.rc=nm(rc.id)+' · '+(rc.v[10]|0)+' yds, '+(rc.v[11]|0)+' TD'}}catch(e){row.none=1}
 /* the league: regular-season records and points of every team (no player numbers) */
 try{const ids=L.teams.map((_,i)=>i),R=id=>L.rec[id]||{},W=id=>(R(id).w|0)+(R(id).t|0)*.5,nm=id=>L.teams[id].name;
  const top=(f,lo)=>ids.slice().sort((a,b)=>lo?f(a)-f(b):f(b)-f(a))[0];
  const pf=id=>R(id).pf|0,pa=id=>R(id).pa|0;
  const b=S.std?STD.rank(S.std,0)[0]:ids.slice().sort((x,y)=>W(y)-W(x)||(pf(y)-pa(y))-(pf(x)-pa(x)))[0],o=top(pf),d=top(pa,true);
  row.lg={best:nm(b)+' · '+(R(b).w|0)+'-'+(R(b).l|0)+(R(b).t?'-'+R(b).t:''),off:nm(o)+' · '+pf(o)+' pts',def:nm(d)+' · '+pa(d)+' allowed'};
  if(A.lw){let bi=null,bd=0;for(const id of ids){const d0=(R(id).w|0)-(A.lw[id]|0);if(d0>bd||d0===bd&&bi!=null&&(W(id)-W(bi)||pf(id)-pa(id)-pf(bi)+pa(bi))>0){bd=d0;bi=id}}if(bi!=null)row.lg.imp=nm(bi)+' · +'+bd+' wins'}
  const lw={};ids.forEach(id=>lw[id]=R(id).w|0);A.lw=lw}catch(e){quiet('aw:awSeason',e)}
 A.sea.push(row);try{save()}catch(e){quiet('aw:awSeason',e)}return row}
/* ----- the SHARE card: a 1080 x 1080 picture made on the phone each time, never stored ----- */
function awCard(kind,d){const c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d'),F=(n)=>n+"px 'Press Start 2P',monospace";
 x.fillStyle='#0b1220';x.fillRect(0,0,1080,1080);x.fillStyle='#132038';for(let i=0;i<1080;i+=120)x.fillRect(0,i,1080,4);
 x.strokeStyle='#ffd400';x.lineWidth=12;x.strokeRect(24,24,1032,1032);
 const t=(s,y,n,col)=>{x.font=F(n);x.fillStyle=col||'#fff';x.textAlign='center';let z=n;while(x.measureText(s).width>980&&z>14){z-=2;x.font=F(z)}x.fillText(s,540,y)};
 t('PIXEL PIGSKIN',110,44,'#ffd400');
 if(kind==='game'){t(d.res,250,84,d.res==='WIN'?'#4ee08a':d.res==='LOSS'?'#ff6b6b':'#fff');
  t(d.a,380,40,d.ca);t(String(d.pa),480,80,'#fff');t('VS',560,28,'#9fb2d0');t(d.b,650,40,d.cb);t(String(d.pb),750,80,'#fff');
  t(d.wk,850,26,'#cfd9ea');if(d.pog)t(d.pog,920,18,'#ffd400')}
 else{t(d.res.toUpperCase(),270,52,d.res==='champion'?'#ffd400':'#fff');t(d.a,420,40,d.ca);t('SEASON '+d.s+' · '+d.rec,540,32,'#fff');if(d.mvp)t('TEAM MVP: '+d.mvp,660,24,'#ffd400')}
 t('chipperbaily.github.io/pixel-pigskin',1010,18,'#9fb2d0');return c}
function awShareData(kind){const L=LG(),me=L.teams[L.me],r=L.rec[L.me]||{},rec=(r.w|0)+'-'+(r.l|0)+(r.t?'-'+r.t:''),col=t=>t&&t.col&&t.col.c||'#fff';
 if(kind==='season'){const row=awSeason()||{};return{a:S.name,ca:col(me),s:S.season,rec:row.rec||rec,res:row.res||'',mvp:row.mvp||''}}
 const g=AW.last||{};return{res:g.res,a:S.name,ca:col(me),b:g.oname,cb:g.ocol,pa:g.mp,pb:g.op,wk:g.wk+' · '+rec,pog:g.pog||''}}
function awShare(kind){try{const c=awCard(kind,awShareData(kind));AW.card=c;awSend(c,'pixel-pigskin-'+(kind==='season'?'season':'game')+'.png')}catch(e){quiet('aw:awShare',e)}}
/* a picture goes out: the phone's share sheet with the game's link, else a download (also KNOCKOUT's champion, kop.js) */
function awSend(c,name){try{
 c.toBlob(b=>{if(!b)return;let f=null;try{f=new File([b],name,{type:'image/png'})}catch(e){quiet('aw:awShare',e)}
  if(f&&navigator.canShare&&navigator.share&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Pixel Pigskin',text:'Pixel Pigskin Football: '+SHG_URL})   /* v3.98: the game link rides along */.catch(()=>{});AW.sent='share';return}
  const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);AW.sent='download'},'image/png')}catch(e){quiet('aw:awShare',e)}}
/* the facts of the game just finished, for its share card */
function awNoteGame(o,mp,op,win,tie,pog){try{const wk=AW.wk||'';const L=LG(),ot=L.teams[o.id];AW.last={oname:o.name,ocol:ot&&ot.col&&ot.col.c||'#fff',mp,op,res:win?'WIN':tie?'TIE':'LOSS',wk,pog}}catch(e){quiet('aw:awNoteGame',e)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-aws]');if(!b)return;awShare(b.dataset.aws)});
