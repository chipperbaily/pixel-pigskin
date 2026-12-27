/* ----- v2.86 BOX SCORES for the games you play by hand. Simmed games keep their score only. NO stat is ever made up: a number is either counted by the game or written -1 (not tracked).
   WHERE: one device key per league and season, pixelPigskin.bx.<slot id>.<season> = JSON list of box records (at most 40, the newest game of a week replaces an older one).
   NEVER in the live save, the .bak, a backup code or the cloud copy. Written once when a game ends (endGame, next to glAdd). Simming and advancing a week run none of this code.
   BOX RECORD  [season, week, a, b, pa, pb, [Ta, Tb], [Pa, Pb]]
     week = the cloud's week number: a regular week is 0.., a playoff round is 100 + round. a = the team that played by hand (a team id; -1 in a classic league), b = its opponent (-1 when it has no id), pa / pb = a's and b's final points.
   T (team line, 17 numbers, -1 = not tracked): 0 first downs, 1 pass att, 2 pass cmp, 3 pass yds, 4 pass TD, 5 interceptions thrown, 6 rush att, 7 rush yds, 8 rush TD, 9 times sacked, 10 fumbles lost, 11 FG made, 12 FG tried, 13 XP made, 14 total yards, 15 total TDs, 16 turnovers.
     Ta is counted from the game. Tb: the opponent's drives are simulated, so only 11 (FG made), 14, 15 and 16 are filled; every other number is -1.
   P (player lines of one side, a list; Pb is always empty because the opponent's players are not tracked): [id, passAtt, passCmp, passYds, passTD, passInt, sacked, rushAtt, rushYds, rushTD, rec, recYds, recTD, fgMade, fgTried, xpMade, xpTried, tackles, sacks, ints], trailing zeros trimmed.
     id = the player's id in a Standard / Full league, or "s0".."s6" (QB RB WR1 WR2 WR3 TE K) in a league without player ids. The game does not count defenders, so 17..19 are never written today.
   CAREER: the player record gets cs = [passAtt .. xpTried] (the same 16 numbers, trailing zeros trimmed). At the season rollover each of my players' season totals are added to his cs and the old season's key is deleted.
   CLOUD (linked leagues): subs/{key}.bx = the box as ONE JSON string; weeks/{key}.bx = a JSON string of the list of that week's boxes. ----- */
const BX_KEYP='pixelPigskin.bx.',BX_MAXG=40,BX_MAXC=2400,BX_WMAX=39000;
const BX_PK=['pass_att','pass_comp','pass_yds','pass_td','pass_int','sacks_taken','rush_att','rush_yds','rush_td','catches','rec_yds','rec_td','fg_made','fg_tried','xp_made','xp_tried'];
const BXS={bad:0,last:''};   /* bad = games whose box was not saved (a check failed), last = why */
const bxKey=(id,s)=>BX_KEYP+id+'.'+s;
const bxSea=()=>S&&S.std?S.std.ssn|0:S&&S.season|0;   /* the season number the boxes are filed under */
const bxOk=r=>Array.isArray(r)&&r.length===8&&typeof r[0]==='number'&&typeof r[1]==='number'&&Array.isArray(r[6])&&r[6].length===2&&Array.isArray(r[7])&&r[7].length===2;
function bxRead(id,s){try{const a=JSON.parse(lsGet(bxKey(id,s))||'[]');return Array.isArray(a)?a.filter(bxOk):[]}catch(e){return[]}}
function bxKeys(id){const o=[];try{const p=BX_KEYP+id+'.';for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(p)===0&&/^\d+$/.test(k.slice(p.length)))o.push([k,+k.slice(p.length)])}}catch(e){quiet('bx:bxKeys',e)}return o}
function bxPut(id,rec){   /* one record in, the same week out; true when written */
 const l=bxRead(id,rec[0]).filter(x=>!(x[1]===rec[1]&&x[2]===rec[2]&&x[3]===rec[3]));l.push(rec);while(l.length>BX_MAXG)l.shift();
 return lsSet(bxKey(id,rec[0]),JSON.stringify(l))}
function bxDrop(id){try{bxKeys(id).forEach(x=>lsDel(x[0]))}catch(e){quiet('bx:bxDrop',e)}}
/* the player lines of MY side, from the same counters as the stats upload (sqLines in cg.js) */
function bxPlayers(){
 const out=[];let L;try{L=sqLines()}catch(e){return out}
 for(const l of L){if(l.slot==null||l.slot>6)continue;
  const v=BX_PK.map(k=>l[k]|0);while(v.length&&!v[v.length-1])v.pop();if(!v.length)continue;
  out.push([String(l.id!=null?l.id:'s'+l.slot),...v])}
 return out}
/* the box of the game in G; null when it must not be kept (and BXS says why). gm / go = the points the league gets. */
function bxBuild(gm,go){
 if(!S||!G||G.exh||!S.id)return null;
 const n=x=>Math.round(+x)||0,st=G.st,o=G.ost||{},sum=a=>(a||[]).reduce((t,v)=>t+(v|0),0);
 let season=bxSea(),wk,a=-1,b=-1;
 if(S.lnk){const g=LNK.game;if(!g||g.fun)return null;season=g.s|0;wk=g.w|0;a=S.stm|0;b=g.opp|0}
 else{wk=S.phase==='reg'?(S.week|0):100+((S.lg?S.lg.po&&S.lg.po.round:S.round)|0);
  if(S.lg){a=S.std?S.stm|0:(typeof S.lg.me==='number'?S.lg.me:-1);b=G.opp&&G.opp.id!=null?G.opp.id|0:-1}}
 if(sum(G.qs&&G.qs.me)!==n(G.me)||sum(G.qs&&G.qs.op)!==n(G.op)){BXS.bad++;BXS.last='quarter scores do not add up to the final score';return null}   /* the check: the box's points are the final score */
 const pl=Object.values(G.pl||{}),ratt=pl.reduce((t,v)=>t+n(v.att),0),fg=st.fg||[0,0],xp=st.xp||[0,0],ints=n(st.ints);
 const Ta=[n(st.fdn),n(st.att),n(st.comp),n(st.pyd),n(st.ptd),ints,ratt,n(st.ryd),n(st.rtd),n(st.sacks),Math.max(0,n(st.to)-ints),n(fg[0]),n(fg[1]),n(xp[0]),n(st.pyd)+n(st.ryd),n(st.ptd)+n(st.rtd),n(st.to)];
 const Tb=Ta.map(()=>-1);Tb[11]=n(o.fg);Tb[14]=n(o.yd);Tb[15]=n(o.td);Tb[16]=n(o.to);
 return[season,wk,a,b,n(gm),n(go),[Ta,Tb],[bxPlayers(),[]]]}
/* endGame() calls this right after glAdd(); one write of the box key, never throws */
function bxAdd(gm,go){try{
 if(!S||!G||G.exh||G.bxDone||OL.on)return;G.bxDone=1;
 const r=bxBuild(gm,go);if(r)bxPut(S.id,r)}catch(e){quiet('bx:bxAdd',e)}}
/* a linked league: the stored box that matches the result being sent (same week, teams and points), as the JSON string for the sub document, or null */
function bxFor(id,season,w,a,b,pa,pb){try{
 const r=bxRead(id,season).find(x=>x[1]===w&&x[2]===a&&x[3]===b&&x[4]===pa&&x[5]===pb);
 if(!r)return null;const j=JSON.stringify(r);return j.length<=BX_MAXC?j:null}catch(e){return null}}
/* a pull: the boxes in the week documents that have my team in them go into my key (a box I played myself is already there) */
function bxPull(s,weeks){try{
 if(!s||!s.id||!s.std||!weeks)return 0;const me=s.stm|0;let n=0;
 for(const k of Object.keys(weeks)){const d=weeks[k];if(!d||typeof d.bx!=='string')continue;
  let l;try{l=JSON.parse(d.bx)}catch(e){continue}if(!Array.isArray(l))continue;
  for(const r of l){if(!bxOk(r)||(r[2]!==me&&r[3]!==me))continue;
   const have=bxRead(s.id,r[0]).some(x=>x[1]===r[1]&&((x[2]===r[2]&&x[3]===r[3])||(x[2]===r[3]&&x[3]===r[2])));
   if(!have&&bxPut(s.id,r))n++}}
 return n}catch(e){return 0}}
/* ----- numbers of a season ----- */
const bxAddV=(t,v)=>{for(let i=0;i<16;i++)t[i]=(t[i]|0)+(v[i]|0);return t};
/* my season: per player id the 16 totals and the number of games, and the team line totals of the games I played by hand */
function bxSeason(id,me){
 const P={},T={g:0,pf:0,pa:0,w:0,l:0,t:0,f:[],al:{yd:0,td:0,fg:0,to:0}};
 for(let i=0;i<17;i++)T.f.push(0);
 const list=bxRead(id,bxSea());
 for(const r of list){
  if(me!=null&&r[2]!==me)continue;
  T.g++;T.pf+=r[4];T.pa+=r[5];r[4]>r[5]?T.w++:r[4]<r[5]?T.l++:T.t++;
  r[6][0].forEach((v,i)=>{T.f[i]+=Math.max(0,v)});
  const b=r[6][1];T.al.yd+=Math.max(0,b[14]);T.al.td+=Math.max(0,b[15]);T.al.fg+=Math.max(0,b[11]);T.al.to+=Math.max(0,b[16]);
  for(const l of r[7][0]){const p=P[l[0]]||(P[l[0]]={v:[],g:0});p.g++;bxAddV(p.v,l.slice(1))}}
 return{P,T,list}}
const bxMe=()=>S&&S.std?S.stm|0:S&&S.lg&&typeof S.lg.me==='number'?S.lg.me:-1;
function bxPName(id){
 try{if(S&&S.std){const t=S.std.teams[S.stm|0],p=t&&t.ro.find(x=>String(x.id)===String(id));if(p)return p.nm}}catch(e){quiet('bx:bxPName',e)}
 const m=/^s([0-6])$/.exec(id);return m?glSlotName(+m[1]):String(id)}
function bxTName(i,rec){
 try{const tl=S&&S.std?S.std.teams:S&&S.lg?S.lg.teams:null,t=tl&&i>=0?tl[i]:null;if(t)return t.nm||t.name||'?'}catch(e){quiet('bx:bxTName',e)}
 if(i===rec[2]||i===bxMe())return S.name||'YOU';
 const g=glList().find(r=>r&&r[0]===rec[0]&&r[4]===rec[4]&&r[5]===rec[5]);return g?glOppName(g):'OPPONENT'}
/* ----- the career: at the rollover each of my players' season totals go onto his record (cs), then the old keys go ----- */
function bxFold(s){try{
 if(!s||!s.id)return;
 const keys=bxKeys(s.id);if(!keys.length)return;
 const t=s.std&&s.std.teams?s.std.teams[s.stm|0]:null,me=s.stm|0;
 if(t&&Array.isArray(t.ro)){
  const by={};t.ro.forEach(p=>{by[String(p.id)]=p});
  keys.sort((x,y)=>x[1]-y[1]).forEach(([k,ss])=>{
   let list=[];try{list=JSON.parse(lsGet(k)||'[]')}catch(e){/*fine: storage*/}
   const tot={};
   (Array.isArray(list)?list:[]).forEach(r=>{if(bxOk(r)&&r[2]===me)for(const l of r[7][0]){bxAddV(tot[l[0]]||(tot[l[0]]=[]),l.slice(1))}});
   for(const id of Object.keys(tot)){const p=by[id];if(!p)continue;const c=Array.isArray(p.cs)?p.cs.slice(0,16):[];bxAddV(c,tot[id]);while(c.length&&!c[c.length-1])c.pop();if(c.length)p.cs=c;else delete p.cs}})}
 keys.forEach(x=>lsDel(x[0]))}catch(e){quiet('bx:bxFold',e)}}
/* a pull rebuilds my roster from the cloud, which has no cs: carry it across by player id */
function bxCsOf(s){const m={};try{const t=s.std.teams[s.stm|0];t.ro.forEach(p=>{if(Array.isArray(p.cs)&&p.cs.length)m[String(p.id)]=p.cs.slice()})}catch(e){quiet('bx:bxCsOf',e)}return m}
function bxCsPut(s,m){try{if(!m)return;const t=s.std.teams[s.stm|0];t.ro.forEach(p=>{const c=m[String(p.id)];if(c)p.cs=c.slice()})}catch(e){quiet('bx:bxCsPut',e)}}
/* ----- screens ----- */
const bxN=v=>v<0?'-':String(v);
function bxWkName(r){const w=r[1];return glWkName([r[0],w>=100?-(w-100+1):w+1],true)}
/* the line of one player or total, for the card: only what he has */
function bxLine(v,ps){
 const o=[],x=i=>v[i]|0;
 if(x(0))o.push(x(1)+'/'+x(0)+' PASSING, '+x(2)+' YDS, '+x(3)+' TD, '+x(4)+' INT');
 if(x(6))o.push(x(6)+' CAR, '+x(7)+' YDS, '+x(8)+' TD');
 if(x(9))o.push(x(9)+' REC, '+x(10)+' YDS, '+x(11)+' TD');
 if(x(13)||x(15))o.push('FG '+x(12)+'/'+x(13)+', XP '+x(14)+'/'+x(15));
 return o.join(' - ')}
/* THIS SEASON and CAREER for a player card (Standard league); '' when there is nothing to say */
function bxCard(p){try{
 if(!S||!S.std||!p||['OL','DL','LB','DB'].includes(p.ps))return'';
 const se=bxSeason(S.id,S.stm|0),mine=se.P[String(p.id)],cs=Array.isArray(p.cs)?p.cs:[];
 const cur=mine?mine.v:[],car=bxAddV(cs.slice(),cur),a=bxLine(cur),b=bxLine(car);
 if(!a&&!b)return'';
 return`<div class="card hbw rrcd bxc"><h3>BY HAND</h3>${a?`<div class="bxl"><b>${sc('THIS SEASON')}</b><span>${sc(a+(mine?' ('+mine.g+(mine.g===1?' GAME':' GAMES')+')':''))}</span></div>`:''}${b?`<div class="bxl"><b>${sc('CAREER')}</b><span>${sc(b)}</span></div>`:''}<div class="sm hbnt">${sc('ONLY GAMES YOU PLAYED YOURSELF COUNT. SIMMED GAMES KEEP NO NUMBERS.')}</div></div>`}catch(e){return''}}
/* the STATS tab PLAYERS: team totals and player totals of this season, added up from the box key when the tab opens */
function bxModel(){
 let se=bxSeason(S.id,bxMe());if(!se.T.g&&bxMe()>=0&&!S.std)se=bxSeason(S.id,-1);   /* v3.57: a classic league files its boxes under team -1 */
 const T=se.T,f=T.f,g=T.g;
 if(!g)return{title:'PLAYERS',msg:'No player stats yet this season. They start with the next game you play by hand.'+(S.std?' Earlier seasons are on each player\'s card (TEAM > ROSTER).':'')}
 const pg=v=>glF(glDiv(v,g),1),ids=Object.keys(se.P),nm=id=>bxPName(id);
 const by=(i,min)=>ids.filter(id=>(se.P[id].v[i]|0)>=min).sort((x,y)=>(se.P[y].v[i]|0)-(se.P[x].v[i]|0));
 const V=(id,i)=>String(se.P[id].v[i]|0);
 const sec=[
  {h:'TEAM',head:['','TOTAL','PER GAME'],rows:[['GAMES',String(g),''],['RECORD',T.w+'-'+T.l+(T.t?'-'+T.t:''),''],['POINTS FOR',String(T.pf),pg(T.pf)],['POINTS AGAINST',String(T.pa),pg(T.pa)],['TOTAL YARDS',String(f[14]),pg(f[14])],['FIRST DOWNS',String(f[0]),pg(f[0])],
   ['PASSING',f[2]+'/'+f[1]+' - '+f[3]+' YDS',''],['PASS TD / INT',f[4]+' / '+f[5],''],['RUSHING',f[6]+' CAR - '+f[7]+' YDS',''],['RUSH TD',String(f[8]),''],['SACKED',String(f[9]),pg(f[9])],['FUMBLES LOST',String(f[10]),''],['FIELD GOALS',f[11]+'/'+f[12],''],['YARDS ALLOWED',String(T.al.yd),pg(T.al.yd)],['TURNOVERS',String(f[16]),pg(f[16])]]}];
 const pa=by(0,1);if(pa.length)sec.push({h:'PASSING',head:['PLAYER','C/A','YDS','TD','INT'],rows:pa.map(id=>[nm(id),V(id,1)+'/'+V(id,0),V(id,2),V(id,3),V(id,4)])});
 const ru=by(6,1);if(ru.length)sec.push({h:'RUSHING',head:['PLAYER','CAR','YDS','TD'],rows:ru.sort((x,y)=>(se.P[y].v[7]|0)-(se.P[x].v[7]|0)).map(id=>[nm(id),V(id,6),V(id,7),V(id,8)])});
 const rc=by(9,1);if(rc.length)sec.push({h:'RECEIVING',head:['PLAYER','REC','YDS','TD'],rows:rc.sort((x,y)=>(se.P[y].v[10]|0)-(se.P[x].v[10]|0)).map(id=>[nm(id),V(id,9),V(id,10),V(id,11)])});
 const kk=ids.filter(id=>(se.P[id].v[13]|0)+(se.P[id].v[15]|0)>0);if(kk.length)sec.push({h:'KICKING',head:['PLAYER','FG','XP'],rows:kk.map(id=>[nm(id),V(id,12)+'/'+V(id,13),V(id,14)+'/'+V(id,15)])});
 return{title:'PLAYERS',sec,note:'Added up from the box scores of the games you played this season. The game does not count defenders.'}}
/* the list under the GAMES tab: this season's played games, newest first, each a tap to its box score */
function bxList(){
 const se=bxSeason(S.id,null),l=se.list.slice().sort((x,y)=>y[1]-x[1]);
 if(!l.length)return'<div class="sm">'+sc('BOX SCORES START WITH THE NEXT GAME YOU PLAY.')+'</div>';
 return'<div class="dv bxlist"><h4>'+sc('BOX SCORES THIS SEASON - TAP ONE')+'</h4>'+l.map(r=>{const me=r[2]===bxMe()||bxMe()<0,pm=me?r[4]:r[5],po=me?r[5]:r[4],on=bxTName(me?r[3]:r[2],r);
  return'<button class="btn alt glb" data-gl="box" data-w="'+r[1]+'" data-a="'+r[2]+'"><span>'+hmEsc(bxWkName(r).replace('WEEK ','W')+' VS '+on)+'</span><b>'+(pm>po?'W':pm<po?'L':'T')+' '+pm+'-'+po+'</b></button>'}).join('')+'</div>'}
/* one box score: the score, the team lines side by side, then the player lines */
/* v3.60: the box record has no overtime field (its shape is shared with the cloud); the game log of the same week has it */
function bxOT(r){try{const w=r[1]>=100?-(r[1]-100+1):r[1]+1,g=glList().find(x=>x[0]===r[0]&&x[1]===w);return!!(g&&g[6])}catch(e){return false}}
function bxHtml(r){
 const A=bxTName(r[2],r),B=bxTName(r[3],r),a=r[6][0],b=r[6][1],w=bxWkName(r);
 const row=(l,x,y)=>'<tr><td>'+hmEsc(l)+'</td><td>'+hmEsc(x)+'</td><td>'+hmEsc(y)+'</td></tr>';
 const cmp=(t,i,j)=>t[i]<0?'-':t[j]+'/'+t[i],yd=(t,i)=>t[i]<0?'-':String(t[i]);
 const team='<div class="dv"><h4>'+sc(hmEsc('TEAM STATS'))+'</h4><table class="glt"><tr><th></th><th>'+hmEsc(abPair(A,B)[0])+'</th><th>'+hmEsc(abPair(A,B)[1])+'</th></tr>'
  +row('TOTAL YARDS',bxN(a[14]),bxN(b[14]))+row('FIRST DOWNS',bxN(a[0]),bxN(b[0]))+row('PASSING',a[1]<0?'-':a[2]+'/'+a[1]+' - '+a[3],'-')+row('RUSHING',a[6]<0?'-':a[6]+' - '+a[7],'-')
  +row('TOUCHDOWNS',bxN(a[15]),bxN(b[15]))+row('FIELD GOALS',a[12]<0?'-':a[11]+'/'+a[12],bxN(b[11]))+row('EXTRA PTS',bxN(a[13]),'-')+row('TURNOVERS',bxN(a[16]),bxN(b[16]))+row('SACKED',bxN(a[9]),'-')+'</table></div>';
 const pl=r[7][0],pn=l=>hmEsc(bxPName(l[0])),x=(l,i)=>l[i]|0;
 const tb=(h,rows)=>rows.length?'<h4 style="margin-top:.6em">'+sc(h)+'</h4><table class="glt">'+rows.join('')+'</table>':'';
 const cell=c=>'<td>'+c+'</td>';
 const P=tb('PASSING',pl.filter(l=>x(l,1)>0).map(l=>'<tr>'+cell(pn(l))+cell(x(l,2)+'/'+x(l,1))+cell(x(l,3)+' YDS')+cell(x(l,4)+' TD')+cell(x(l,5)+' INT')+'</tr>'))
  +tb('RUSHING',pl.filter(l=>x(l,7)>0).map(l=>'<tr>'+cell(pn(l))+cell(x(l,7)+' CAR')+cell(x(l,8)+' YDS')+cell(x(l,9)?x(l,9)+' TD':'')+'</tr>'))
  +tb('RECEIVING',pl.filter(l=>x(l,10)>0).map(l=>'<tr>'+cell(pn(l))+cell(x(l,10)+' REC')+cell(x(l,11)+' YDS')+cell(x(l,12)?x(l,12)+' TD':'')+'</tr>'))
  +tb('KICKING',pl.filter(l=>x(l,14)>0||x(l,16)>0).map(l=>'<tr>'+cell(pn(l))+cell('FG '+x(l,13)+'/'+x(l,14))+cell('XP '+x(l,15)+'/'+x(l,16))+'</tr>'));
 return'<div class="sm">'+sc(hmEsc(w))+'</div><h1 class="mh bxh">'+hmEsc(abPair(A,B)[0])+' '+r[4]+' - '+r[5]+' '+hmEsc(abPair(A,B)[1])+(bxOT(r)?' (OT)':'')+'</h1><div class="sm">'+sc(hmEsc(A+' VS '+B))+'</div><div class="glg">'+team+'<div class="dv">'+(P||'<div class="sm">'+sc('NO PLAYER LINES')+'</div>')+'</div></div><div class="sm">'+sc("THE OPPONENT'S DRIVES ARE SIMULATED, SO ONLY ITS YARDS, TOUCHDOWNS, FIELD GOALS AND TURNOVERS ARE KEPT. DEFENDERS ARE NOT COUNTED.")+'</div>'}
queueMicrotask(()=>{try{if(window.__pp)window.__pp.bx={bxBuild,bxAdd,bxRead,bxKey,bxKeys,bxFor,bxPull,bxFold,bxSeason,bxModel,bxList,bxHtml,bxCard,bxCsOf,bxCsPut,bxOk,BXS,bxPut,bxDrop}}catch(e){quiet('bx:start',e)}});
