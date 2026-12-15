/* ----- GAME LOG and STATS (v1.84). Every game the player plays by hand adds ONE small record to S.gl (kept inside the league / classic save, so backup codes and
   the cloud copy carry it; it is NOT in REPORT A PROBLEM and NOT in the mid-game snapshot). Records are flat arrays of numbers, newest last, at most GL_MAX.
   Not logged: SIM GAME (lgSimMine never reaches endGame), exhibitions, abandoned games (no endGame), a game left with SAVE AND EXIT (logged when finished after RESUME).
   Record fields (indexes):
    0 season  1 week (1.. regular season, -1.. playoff round 1..)  2 opponent (league: team id, classic: name)  3 home (1 home, 0 away, 2 neutral)
    4 my points  5 their points  6 overtime (0/1)  7 difficulty level  8 game speed step (0..4: SLOWER, SLOW, MEDIUM, FAST, FASTER; v2.30: the old step nearest the 1..10 slider, SPD_STEP in hp.js)  9 CALL YOUR DEFENSE on (0/1)
    10 first downs  11 turnovers  12 sacks taken  13 completions  14 attempts  15 pass yards  16 pass TDs  17 interceptions (13..17 = the passer's line)
    18 rush attempts  19 rush yards  20 rush TDs  21 FG made  22 FG tried
    23..26 top rusher: slot, attempts, yards, TDs   27..30 top receiver: slot, catches, yards, TDs
   Slots: 0 QB 1 RB 2 WR1 3 WR2 4 WR3 5 TE 6 K (so a renamed player keeps his stats; screens show the CURRENT names).
   Total yards = pass yards + rush yards, plays = attempts + sacks + rush attempts (both worked out when shown). ----- */
const GL_MAX=60,GL_SLOT=['QB','RB','WR1','WR2','WR3','TE','K'],GL_NOLOG='Stats show up after your first game. Play or sim a game and come back.';
const GL={on:false,tab:'season',sea:null,confirm:false,msg:'',mt:0,bx:null};   /* v2.86: bx = [week, team a] of the box score that is open */
const glList=()=>S&&Array.isArray(S.gl)?S.gl:[];
function glSlotOf(name,pos){const n=S.names||{};
 const k=/#([0-6])$/.exec(name);if(k)return +k[1]; /* v1.97: a player whose name is shared on the roster is keyed NAME#slot (see plKey in p3.js) */
 if(name===n.qb)return 0;if(name===n.rb)return 1;const w=n.wr||[];for(let i=0;i<3;i++)if(name===w[i])return 2+i;if(name===n.te)return 5;if(name===n.k)return 6;
 return pos==='RB'?1:pos==='TE'?5:pos==='K'?6:pos==='WR'?2:0}
function glSlotName(s){const n=S.names||{};const v=s===0?n.qb:s===1?n.rb:s>=2&&s<=4?(n.wr||[])[s-2]:s===5?n.te:s===6?n.k:'';return v||GL_SLOT[s]||'?'}
/* the record for the game in G, worked out from the same numbers as the end screen and the box score; null when it must not be logged */
function glBuild(){
 if(!S||!G||G.exh)return null;
 const st=G.st,pls=Object.entries(G.pl||{}),n=x=>Math.round(+x)||0;
 const ratt=pls.reduce((a,[,v])=>a+n(v.att),0);
 const R=pls.filter(([,v])=>v.att>0).sort((a,b)=>b[1].ruy-a[1].ruy)[0],C=pls.filter(([,v])=>v.rec>0).sort((a,b)=>b[1].recy-a[1].recy)[0];
 let wk;if(S.phase==='reg')wk=(S.week|0)+1;else wk=-(((S.lg?S.lg.po&&S.lg.po.round:S.round)|0)+1);
 const opp=S.lg?(G.opp&&G.opp.id!=null?G.opp.id:-1):String(G.opp&&G.opp.name||'');
 if(!spdLoaded)spdLoad();
 const sp=SPD_STEP[spdN-1]|0;
 return[S.season|0,wk,opp,G.home===true?1:G.home===false?0:2,n(G.me),n(G.op),G.ot?1:0,DIFF(),sp,dcIsOn()?1:0,
  n(st.fdn),n(st.to),n(st.sacks),n(st.comp),n(st.att),n(st.pyd),n(st.ptd),n(st.ints),
  ratt,n(st.ryd),n(st.rtd),n(st.fg&&st.fg[0]),n(st.fg&&st.fg[1]),
  R?glSlotOf(R[0],R[1].pos):-1,R?n(R[1].att):0,R?n(R[1].ruy):0,R?n(R[1].rtd):0,
  C?glSlotOf(C[0],C[1].pos):-1,C?n(C[1].rec):0,C?n(C[1].recy):0,C?n(C[1].td):0]}
/* called by endGame() right before the result is recorded, so the same save call writes both. Exactly once per game: G.glDone, plus one record per season+week. */
function glAdd(){try{
 if(!S||!G||G.exh||G.glDone)return;
 const r=glBuild();if(!r)return;
 if(!Array.isArray(S.gl))S.gl=[];
 G.glDone=1;
 if(S.gl.some(x=>x&&x[0]===r[0]&&x[1]===r[1]))return;
 S.gl.push(r);while(S.gl.length>GL_MAX)S.gl.shift()}catch(e){}}
/* ---------- numbers shown ---------- */
const glDiv=(a,b)=>b>0?a/b:0,glF=(v,d)=>(Math.round((+v||0)*Math.pow(10,d))/Math.pow(10,d)).toFixed(d);
function glRating(c,a,y,td,i){if(!(a>0))return 0;const k=v=>Math.max(0,Math.min(2.375,v));
 return(k((c/a-.3)*5)+k((y/a-3)*.25)+k(td/a*20)+k(2.375-i/a*25))/6*100}
function glAgg(L){
 const t={g:L.length,w:0,l:0,t:0,pf:0,pa:0,fdn:0,to:0,sk:0,comp:0,att:0,pyd:0,ptd:0,ints:0,ratt:0,ryd:0,rtd:0,fgm:0,fga:0,ru:{},rc:{}};
 for(const r of L){
  t.pf+=r[4];t.pa+=r[5];r[4]>r[5]?t.w++:r[4]<r[5]?t.l++:t.t++;
  t.fdn+=r[10];t.to+=r[11];t.sk+=r[12];t.comp+=r[13];t.att+=r[14];t.pyd+=r[15];t.ptd+=r[16];t.ints+=r[17];
  t.ratt+=r[18];t.ryd+=r[19];t.rtd+=r[20];t.fgm+=r[21];t.fga+=r[22];
  if(r[23]>=0){const u=t.ru[r[23]]||(t.ru[r[23]]={a:0,y:0,td:0});u.a+=r[24];u.y+=r[25];u.td+=r[26]}
  if(r[27]>=0){const u=t.rc[r[27]]||(t.rc[r[27]]={c:0,y:0,td:0});u.c+=r[28];u.y+=r[29];u.td+=r[30]}}
 t.yds=t.pyd+t.ryd;t.plays=t.att+t.sk+t.ratt;return t}
const glRec=t=>t.w+'-'+t.l+(t.t?'-'+t.t:'');
function glBest(o,key){let b=null;for(const k in o)if(!b||o[k][key]>b[1][key])b=[+k,o[k]];return b}
function glSeasons(){return[...new Set(glList().map(r=>r[0]))].sort((a,b)=>a-b)}
function glOppName(r){if(typeof r[2]==='string')return r[2];const t=S.lg&&S.lg.teams&&S.lg.teams[r[2]];return t?t.name:'?'}
function glWkName(r,full){const w=r[1];if(w>0)return(full?'WEEK ':'W')+w;
 if(S.lg){const nm=lgCfg(S.lg).rnd[-w-1];return full?(nm||'PLAYOFFS'):'PO'+(-w)}
 return full?(w===-1?'SEMIFINAL':'CHAMPIONSHIP'):(w===-1?'SF':'CH')}
const glRes=r=>(r[4]>r[5]?'W':r[4]<r[5]?'L':'T')+' '+r[4]+'-'+r[5]+(r[6]?' OT':'');
/* ---------- models: one structure feeds both the screen and the copied text, so they always match ---------- */
function glModel(tab){
 if(tab==='players')return bxModel();   /* v2.86: team and player totals of this season, from the box key */
 const all=glList();if(!all.length&&tab!=='history')return{empty:true,title:tab.toUpperCase()};
 if(tab==='games'){
  const rows=all.slice().reverse().map(r=>['S'+r[0]+' '+glWkName(r),(r[3]===1?'VS ':r[3]===0?'AT ':'')+glOppName(r),glRes(r),String(r[7]),String(r[15]),String(r[19]),String(r[11])]);
  return{title:'GAMES',table:{head:['GAME','OPPONENT','RESULT','LVL','PASS','RUSH','TO'],rows},note:'Only games you play are logged. Simulated games and quick play games are not.'}}
 if(tab==='history'){
  /* v3.57: RECORD and RESULT are the team's real season (the league's record now, the season row of S.aw for a finished one); the stat columns stay "games you played" */
  const aw=(S.aw&&Array.isArray(S.aw.sea))?S.aw.sea:[],L=(()=>{try{return LG()||(S.std?stdView(S):null)}catch(e){return null}})(),me=bxMe();
  const real=s=>{const a=aw.find(x=>x&&x.s===s);if(a)return[a.rec||'-',a.res||'-'];if(s===S.season&&L&&L.rec&&L.rec[me]){const r=L.rec[me];return[r.w+'-'+r.l+(r.t?'-'+r.t:''),S.over?'-':'IN PROGRESS']}return['-','-']};
  const ss=[...new Set([...glSeasons(),...aw.map(x=>x.s),...(S.season?[S.season]:[])])].sort((a,b)=>a-b);
  const rows=ss.map(s=>{const mine=all.filter(r=>r[0]===s),t=glAgg(mine),h=S.lg&&Array.isArray(S.lg.hist)?S.lg.hist.find(x=>x&&x.s===s):null,[rc,rs]=real(s),n=mine.length;
   return['S'+s,rc,(h&&S.lg&&h.id===S.lg.me&&!/CHAMP/i.test(rs)?'CHAMPIONS':rs),n+' PLAYED',n?t.pf+'-'+t.pa:'-',n?String(t.pyd):'-',n?String(t.ryd):'-',n?String(t.ptd+t.rtd):'-',n?String(t.ints):'-']});
  return{title:'HISTORY',table:{head:['SEASON','RECORD','RESULT','BY HAND','PF-PA','PASS YD','RUSH YD','TD','INT'],rows},note:'Record and result are the whole season. The other columns count only the games you played.'}}
 const ss=glSeasons();if(ss.indexOf(GL.sea)<0)GL.sea=ss[ss.length-1];
 const L=all.filter(r=>r[0]===GL.sea),t=glAgg(L),g=t.g,pg=v=>glF(glDiv(v,g),1);
 const QB=glSlotName(0),ru=glBest(t.ru,'y'),rc=glBest(t.rc,'y');
 const sec=[
  {h:'RECORD',head:['','TOTAL','PER GAME'],rows:[['GAMES PLAYED',String(g),''],['RECORD',glRec(t),''],['POINTS FOR',String(t.pf),pg(t.pf)],['POINTS AGAINST',String(t.pa),pg(t.pa)]]},
  {h:'PASSING',head:['','TOTAL','PER GAME'],rows:[['COMP/ATT',t.comp+'/'+t.att,''],['COMP PCT',glF(glDiv(t.comp,t.att)*100,1)+'%',''],['YARDS',String(t.pyd),pg(t.pyd)],['YARDS/ATT',glF(glDiv(t.pyd,t.att),1),''],
   ['TOUCHDOWNS',String(t.ptd),pg(t.ptd)],['INTERCEPTIONS',String(t.ints),pg(t.ints)],['SACKS TAKEN',String(t.sk),pg(t.sk)],['PASSER RATING',glF(glRating(t.comp,t.att,t.pyd,t.ptd,t.ints),1),'']]},
  {h:'RUSHING',head:['','TOTAL','PER GAME'],rows:[['ATTEMPTS',String(t.ratt),pg(t.ratt)],['YARDS',String(t.ryd),pg(t.ryd)],['YARDS/CARRY',glF(glDiv(t.ryd,t.ratt),1),''],['TOUCHDOWNS',String(t.rtd),pg(t.rtd)]]},
  {h:'TEAM',head:['','TOTAL','PER GAME'],rows:[['TOTAL YARDS',String(t.yds),pg(t.yds)],['FIRST DOWNS',String(t.fdn),pg(t.fdn)],['PLAYS',String(t.plays),pg(t.plays)],['TURNOVERS',String(t.to),pg(t.to)],['FIELD GOALS',t.fgm+'/'+t.fga,'']]},
  {h:'LEADERS',head:['','',''],rows:[
   ['QB '+QB,t.pyd+' PASS YDS',t.ptd+' TD '+t.ints+' INT'],
   ru?['RUSHER '+glSlotName(ru[0]),ru[1].y+' RUSH YDS',ru[1].a+' CAR '+ru[1].td+' TD']:['RUSHER','-',''],
   rc?['RECEIVER '+glSlotName(rc[0])+' ('+GL_SLOT[rc[0]]+')',rc[1].y+' REC YDS',rc[1].c+' REC '+rc[1].td+' TD']:['RECEIVER','-','']]}];
 return{title:'SEASON '+GL.sea,sea:GL.sea,sec,note:'All numbers are from games you played.'}}
function glHead(){const f=S.lg?lgCfg(S.lg).tag+' - '+S.lg.teams.length+' TEAMS':'CLASSIC FRANCHISE - 8 GAME SEASON';return'PIXEL PIGSKIN V'+APP_VERSION+' - '+f+' - STATS'}
const glRow=a=>a.filter(x=>x!=='').join(' | ');
function glText(tab){
 const m=glModel(tab),o=[glHead(),S.name+' - '+m.title];
 if(m.empty){o.push(GL_NOLOG);return o.join('\n')}
 if(m.table){o.push(glRow(m.table.head));m.table.rows.forEach(r=>o.push(glRow(r)))}
 if(m.sec)m.sec.forEach(s=>{o.push('');o.push(glRow([s.h,...s.head.slice(1)]));s.rows.forEach(r=>o.push(glRow(r)))});
 if(m.note){o.push('');o.push(m.note)}
 return o.join('\n')}
function glLogText(){
 const all=glList(),o=[glHead(),S.name];
 if(!all.length){o.push(GL_NOLOG);return o.join('\n')}
 o.push('GAMES LOGGED '+all.length+' (LATEST '+GL_MAX+')');
 o.push('SEASONS');
 for(const s of glSeasons()){const t=glAgg(all.filter(r=>r[0]===s));
  o.push('SEASON '+s+': '+glRec(t)+' PF '+t.pf+' PA '+t.pa+' PASS '+t.comp+'/'+t.att+' '+t.pyd+' YDS '+t.ptd+' TD '+t.ints+' INT RUSH '+t.ratt+' '+t.ryd+' YDS '+t.rtd+' TD TURNOVERS '+t.to+' SACKS '+t.sk)}
 o.push('GAMES (NEWEST FIRST)');
 for(const r of all.slice().reverse()){
  o.push('S'+r[0]+' '+glWkName(r,true)+' | '+(r[3]===1?'VS ':r[3]===0?'AT ':'')+glOppName(r)+' | '+glRes(r)+' | LEVEL '+r[7]+' SPEED '+r[8]+' DEFENSE '+r[9]
   +' | PASS YD '+r[15]+' RUSH YD '+r[19]+' TURNOVERS '+r[11]
   +' | TOTAL YD '+(r[15]+r[19])+' FIRST DOWNS '+r[10]+' SACKS '+r[12]+' PLAYS '+(r[14]+r[12]+r[18])
   +' | PASSING '+r[13]+'/'+r[14]+' '+r[15]+' YDS '+r[16]+' TD '+r[17]+' INT | RUSHING '+r[18]+' CAR '+r[19]+' YDS '+r[20]+' TD | FG '+r[21]+'/'+r[22]
   +' | '+glSlotName(0)+' (QB) '+r[13]+'/'+r[14]+' '+r[15]+' YDS '+r[16]+' TD '+r[17]+' INT'
   +' | '+(r[23]>=0?glSlotName(r[23])+' ('+GL_SLOT[r[23]]+') '+r[24]+' CAR '+r[25]+' YDS '+r[26]+' TD':'NO RUSHER')
   +' | '+(r[27]>=0?glSlotName(r[27])+' ('+GL_SLOT[r[27]]+') '+r[28]+' REC '+r[29]+' YDS '+r[30]+' TD':'NO RECEIVER'))}
 return o.join('\n')}
/* ---------- the screen (an overlay like REPORT A PROBLEM and HOW TO PLAY; it reads S and never writes G, the snapshot or a save) ---------- */
function glTable(h,rows,cls){return'<div class="gltw"><table class="glt'+(cls||'')+'"><tr>'+h.map(x=>'<th>'+hmEsc(x)+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+hmEsc(c)+'</td>').join('')+'</tr>').join('')+'</table></div>'}
function glRender(){
 const e=$('gl');if(!e)return;
 if(GL.bx){const r=bxRead(S.id,bxSea()).find(x=>x[1]===GL.bx[0]&&x[2]===GL.bx[1]);   /* v2.86: one box score */
  if(r){e.innerHTML='<div class="glw"><div class="row glr"><button class="btn xs alt glk" data-gl="boxback">BACK</button><h1 class="mh glh">BOX SCORE</h1></div>'+bxHtml(r)+'</div>';e.scrollTop=0;return}
  GL.bx=null}
 const m=glModel(GL.tab),tabs=[['season','SEASON'],['players','PLAYERS'],['history','HISTORY'],['games','GAMES']];
 let h='<div class="glw"><div class="row glr"><button class="btn xs alt" data-gl="back">BACK</button><h1 class="mh glh">STATS</h1></div><div class="sm">'+sc(hmEsc(S.name))+'</div>'
  +'<div class="row glr glt" role="tablist">'+tabs.map(t=>'<button class="btn xs'+(GL.tab===t[0]?'':' alt')+'" data-gl="tab" data-t="'+t[0]+'" role="tab" aria-selected="'+(GL.tab===t[0])+'">'+t[1]+'</button>').join('')+'</div>';
 if(m.empty)h+='<p class="glmsg kt-empty">'+hmEsc(GL_NOLOG)+'</p>';
 if(m.msg)h+='<p class="glmsg kt-empty">'+hmEsc(m.msg)+'</p>';   /* v3.57: empty messages in sentence case */
 else if(!m.empty){   /* v4.65 (#148): an empty league shows only the empty state (it showed "Season null") */
  if(GL.tab==='season'){const ss=glSeasons(),i=ss.indexOf(GL.sea);
   h+='<div class="row glr"><button class="btn xs alt" data-gl="prev" aria-label="EARLIER SEASON"'+(i<=0?' disabled':'')+'>&lt;</button><span class="sm glsea">'+sc('SEASON '+GL.sea)+'</span><button class="btn xs alt" data-gl="next" aria-label="LATER SEASON"'+(i>=ss.length-1?' disabled':'')+'>&gt;</button></div>'}
  if(m.sec)h+='<div class="glg">'+m.sec.map(s=>'<div class="dv"><h4>'+s.h+'</h4>'+glTable(s.head,s.rows,s.h==='LEADERS'?' gll':'')+'</div>').join('')+'</div>';
  if(m.table)h+='<div class="dv glwide">'+glTable(m.table.head,m.table.rows,' glwt')+'</div>';
  if(m.note)h+='<div class="sm">'+sc(m.note)+'</div>'}
 if(GL.tab==='history')h+=awHistHtml();   /* v3.47: season awards and milestones */
 if(GL.tab==='games')h+=bxList();   /* v2.86: this season's played games, each a tap to its box score */
 h+='<div class="row glr">'+(devOn()?'<button class="btn xs" data-gl="copy">COPY STATS</button>':'')   /* v3.61: an owner tool */
  +(GL.tab==='games'&&devOn()?'<button class="btn xs alt" data-gl="copylog">COPY LOG</button><button class="btn xs alt" data-gl="clear">CLEAR GAME LOG</button>':'')+'</div>';
 if(GL.confirm)h+='<div class="dv glcf" role="alert"><div>This deletes the game log for this league. The league itself is not changed.</div><div class="row glr"><button class="btn xs" data-gl="yes">YES</button><button class="btn xs alt" data-gl="no">NO</button></div></div>';
 h+='<div class="sm" id="glm" aria-live="polite">'+sc(hmEsc(GL.msg))+'</div><textarea id="glbox" readonly rows="8" style="display:none" aria-label="STATS TEXT"></textarea></div>';
 const keep=e.scrollTop;e.innerHTML=h;e.scrollTop=keep}
function glSay(t){GL.msg=t;const m=$('glm');if(m)m.textContent=sc(t);clearTimeout(GL.mt);if(t)GL.mt=setTimeout(()=>{GL.msg='';const m=$('glm');if(m)m.textContent=''},2500)}
async function glCopy(text,btn){
 try{
  const label=btn?btn.textContent:'',ok=()=>{glSay('COPIED');if(btn){btn.textContent='COPIED';setTimeout(()=>{try{if(btn.textContent==='COPIED')btn.textContent=label}catch(x){}},2000)}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);ok();return}}catch(e){}
  const o=$('glbox');if(!o)return;o.style.display='block';o.value=text;o.focus();o.select();try{o.setSelectionRange(0,text.length)}catch(e){}
  let done=false;try{done=document.execCommand&&document.execCommand('copy')}catch(e){}
  if(done){o.style.display='none';ok()}else glSay('Copy was blocked. The text is selected below: press and hold, then copy.')
 }catch(e){}}
function glPanel(){let e=$('gl');
 if(!e){e=document.createElement('div');e.id='gl';e.className='screen top ovp';e.style.background='#070a12';$('app').appendChild(e);
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();glEsc()}else if(ev==='keydown'&&x.key==='Tab')glTab(x)}); /* keys typed here never reach the game; Tab stays inside the panel */
  e.addEventListener('click',x=>{const b=x.target.closest&&x.target.closest('[data-gl]');if(!b||b.disabled)return;const a=b.dataset.gl,ss=glSeasons();
   if(a==='back')glClose();
   else if(a==='tab'){GL.tab=b.dataset.t;GL.confirm=false;glRender();const n=e.querySelector('[data-gl=tab][data-t='+GL.tab+']');if(n)n.focus({preventScroll:true})}
   else if(a==='prev'||a==='next'){const i=ss.indexOf(GL.sea)+(a==='next'?1:-1);if(i>=0&&i<ss.length){GL.sea=ss[i];glRender();const n=e.querySelector('[data-gl='+a+']');if(n&&!n.disabled)n.focus({preventScroll:true})}}
   else if(a==='box'){GL.bx=[+b.dataset.w,+b.dataset.a];glRender();const n=e.querySelector('[data-gl=boxback]');if(n)n.focus({preventScroll:true})}
   else if(a==='boxback'){GL.bx=null;glRender();const n=e.querySelector('[data-gl=box]')||e.querySelector('[data-gl=tab][data-t=games]');if(n)n.focus({preventScroll:true})}
   else if(a==='copy')glCopy(glText(GL.tab),b);
   else if(a==='copylog')glCopy(glLogText(),b);
   else if(a==='clear'){GL.confirm=true;glRender();const n=e.querySelector('[data-gl=no]');if(n)n.focus({preventScroll:true})}
   else if(a==='no'){GL.confirm=false;glRender();const n=e.querySelector('[data-gl=clear]');if(n)n.focus({preventScroll:true})}
   else if(a==='yes'){GL.confirm=false;S.gl=[];GL.sea=null;save();try{saveNow()}catch(x2){}glRender();glSay('GAME LOG CLEARED')}})}
 return e}
function glTab(x){const e=$('gl');if(!e)return;const f=[...e.querySelectorAll('button:not([disabled]),textarea')].filter(b=>b.offsetParent);if(!f.length)return;const a=document.activeElement,i=f.indexOf(a);
 if(x.shiftKey&&i<=0){x.preventDefault();f[f.length-1].focus()}else if(!x.shiftKey&&(i<0||i===f.length-1)){x.preventDefault();f[0].focus()}}
function glOpen(){if(GL.on||!S||HP.on||XP.on)return;try{usgScr('stats')}catch(e){}
 try{const e=glPanel();GL.on=true;GL.confirm=false;GL.msg='';GL.sea=null;GL.bx=null;glRender();e.classList.add('on');e.scrollTop=0;const n=e.querySelector('[data-gl=tab].btn:not(.alt)')||e.querySelector('[data-gl]');if(n)n.focus({preventScroll:true})}catch(x){GL.on=false}}
function glClose(){if(!GL.on)return;GL.on=false;GL.confirm=false;try{const e=$('gl');if(e){e.classList.remove('on');if(e.contains(document.activeElement))document.activeElement.blur()}
 const b=document.querySelector('#sub [data-shs=stats]');if(b)b.focus({preventScroll:true})}catch(x){}}
function glEsc(){if(GL.bx){GL.bx=null;glRender();return}if(GL.confirm){GL.confirm=false;glRender();return}glClose()}
function glSetTab(t){GL.tab=t;GL.bx=null}   /* v3.57 test hook */
