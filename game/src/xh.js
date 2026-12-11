/* ---------- v1.92: EXHIBITION tab on the home screen. Pick a league (one of your saved leagues, or a brand new NFL / COLLEGE one), then your team and the opponent from it, and play one game.
   The game runs on a throwaway copy of the league (S.sbx=1): nothing is saved, no record, no credits, no game log, no saved-game snapshot, and your real leagues are not touched.
   Only the picker's own settings are remembered, under pixelPigskin.exh. The exhibition inside a league (EXHIBITION on the hub) is unchanged. ---------- */
const XH_KEY='pixelPigskin.exh',DNM=['ROOKIE','ROOKIE','EASY','EASY','PRO','HARD','HARD','ALL-PRO','ALL-PRO','LEGEND'];
const XH={src:null,me:null,opp:null,site:true,q:90,flip:true,diff:5,dd:0,drafts:{},cache:{},prev:null,ul:{},more:false,on:false,play:'full',dfa:true};   /* v2.53: ul = the uniforms picked on the EXHIBITION screen (in memory only, key 'league:team'); more / on = the settings card and the ONLINE card are open */
try{const o=JSON.parse(lsGet(XH_KEY)||'null');if(o&&o.v===1){if(typeof o.src==='string')XH.src=o.src;if(o.site===true||o.site===false||o.site===null)XH.site=o.site;if([60,90,150].includes(o.q))XH.q=o.q;XH.flip=o.flip!==false;if(o.diff>=1&&o.diff<=10)XH.diff=Math.round(o.diff);if(o.dd>=-5&&o.dd<=5)XH.dd=Math.round(o.dd)}}catch(e){}
const xhSave=()=>lsSet(XH_KEY,JSON.stringify({v:1,src:XH.src,site:XH.site,q:XH.q,flip:XH.flip,diff:XH.diff,dd:XH.dd}));
/* the leagues you can pick from: saved leagues (not the old classic ones) and the two formats */
const xhSaved=()=>rdVis().filter(e=>/FORMAT|STANDARD|LEAGUE/.test(e.fmt||'')&&!/CLASSIC/.test(e.fmt||''));   /* v3.56: Standard and Full leagues too ("one of yours") */
function xhLeague(){
 const sv=xhSaved();
 if(XH.src==null)XH.src=sv.length?sv[0].id:'NFL'; /* nothing picked yet: your most recent league, or a new NFL one */
 if(XH.src!=='NFL'&&XH.src!=='COL'&&!sv.some(e=>e.id===XH.src))XH.src='NFL';
 if(LGF[XH.src]){const L=XH.drafts[XH.src]||(XH.drafts[XH.src]=lgMake('EXHIBITION',XH.src));return{L,id:null,own:null,cf:lgCfg(L)}}
 let d=XH.cache[XH.src];if(d===undefined){d=XH.cache[XH.src]=(()=>{try{const s=loadSlot(XH.src);if(s&&!s.lg&&s.std){try{s.lg=stdView(s)}catch(x){}}return s&&s.lg?s:null}catch(e){return null}})()}
 if(!d){XH.src='NFL';return xhLeague()}
 return{L:d.lg,id:XH.src,own:d.std?d.stm|0:d.lg.me,cf:lgCfg(d.lg)}}
function xhTeams(sel){const n=sel.L.teams.length;
 const okT=v=>Number.isInteger(v)&&v>=0&&v<n;
 if(!okT(XH.me))XH.me=sel.own!=null&&sel.own<n?sel.own:0;
 if(!okT(XH.opp)||XH.opp===XH.me){let o;do{o=ri(0,n-1)}while(o===XH.me);XH.opp=o}}
function xhOpts(sel,cur,skip){const L=sel.L,cf=sel.cf;let h='';
 for(let c=0;c<cf.nc;c++)for(let d=0;d<cf.dv;d++){
  const ids=lgDivIds(c,d,cf).filter(i=>i!==skip&&L.teams[i]);if(!ids.length)continue;
  h+=`<optgroup label="${hmEsc(cf.dv>1?L.conf[c]+' '+L.div[d]:L.conf[c])}">`+ids.map(i=>{const t=L.teams[i];return`<option value="${i}" ${i===cur?'selected':''}>${hmEsc(t.name)} (OFF ${t.off.toFixed(1)} DEF ${t.def.toFixed(1)})</option>`}).join('')+'</optgroup>'}
 return h}
function hmExh(){
 const sel=xhLeague();xhTeams(sel);const L=sel.L,x=XH,sv=xhSaved();
 const shN=n=>n.length>12?n.slice(0,11)+'.':n,   /* v2.71 B11: short labels so none is cut at 360 wide */
  leagueOpts=sv.map(e=>`<option value="${e.id}" ${x.src===e.id?'selected':''}>${hmEsc(shN(e.name))} - ${/COLLEGE/.test(e.fmt)?'COLLEGE':'PRO'}</option>`).join('')
  +Object.values(LGF).map(f=>`<option value="${f.id}" ${x.src===f.id?'selected':''}>NEW ${f.id==='COL'?'COLLEGE':'PRO LEAGUE'} - ${lgN(f)} TEAMS</option>`).join('');
 const card='style="flex:none;width:100%;max-width:40em"',ed=!!sel.id,inLg=!UI.hm&&S&&sel.id===S.id;
 const tm=(i,s)=>{const t=L.teams[i];return{kind:'xh',t,away:!!s,name:t.name,role:s?'RIGHT TEAM':sel.own===i?'YOUR TEAM':'LEFT TEAM',key:x.src+':'+i,ed,who:s?'RIGHT SIDE.':'LEFT SIDE.',sub:(sel.id?L.name:'NEW LEAGUE')+' - OFF '+t.off.toFixed(1)+' DEF '+t.def.toFixed(1)}};
 const site=x.site===true?'HOME':x.site===false?'AWAY':'NEUTRAL',note=`NO EFFECT ON YOUR RECORD AND NOTHING IS SAVED. ${inLg?'THIS LEAGUE: ':''}LEVEL ${x.diff} ${DNM[x.diff-1]}, ${x.q} SECOND QUARTERS, DRIVE ${x.flip?'LEFT':'RIGHT'}, ${site}.`;
 const more=x.more?`<div class="card" ${card}><h3>TEAMS</h3>
 <div class="row"><span class="sm" style="width:6em">${sc(`LEFT TEAM`)}</span><select id="xhM" style="min-width:28em;max-width:100%">${xhOpts(sel,x.me,x.opp)}</select></div>
 <div class="row"><span class="sm" style="width:6em">${sc(`RIGHT TEAM`)}</span><select id="xhO" style="min-width:28em;max-width:100%">${xhOpts(sel,x.opp,x.me)}</select><button class="btn xs alt" data-xh="rnd">RANDOM</button></div><div class="row" style="margin-top:.9em">${persBtn('ex','data-xh="pers"')}</div>${scoutHtml(persRec(PERS.ex))}</div>
 <div class="card" ${card}><h3>GAME SETTINGS</h3><div class="row"><span class="sm">${sc(`DRIVE:`)}</span><button class="btn xs ${x.flip?'alt':'sel'}" data-xh="d0">RIGHT &gt;</button><button class="btn xs ${x.flip?'sel':'alt'}" data-xh="d1">&lt; LEFT</button><span class="sm">${sc(`QUARTER:`)}</span>${[60,90,150].map(q=>`<button class="btn xs ${x.q===q?'sel':'alt'}" data-xh="q${q}">${q}S</button>`).join('')}</div>
 <div class="row" style="margin-top:.5em"><span class="sm">${sc(`SITE:`)}</span>${[[true,'HOME'],[false,'AWAY'],[null,'NEUTRAL']].map(([v,t])=>`<button class="btn xs ${x.site===v?'sel':'alt'}" data-xh="s${v}">${t}</button>`).join('')}</div>
 <div class="row" style="margin-top:.9em"><span class="sm">${sc(`LEVEL (5 = EVEN):`)}</span><button class="btn xs alt" data-xh="dl-1">-</button><span class="sm">${sc(`${x.diff} ${DNM[x.diff-1]}`)}</span><button class="btn xs alt" data-xh="dl1">+</button></div><div class="row" style="margin-top:.5em"><span class="sm">${sc(`DEFENSE (0 = NORMAL):`)}</span><button class="btn xs alt" data-xh="dd-1">-</button><span class="sm">${sc(`${(x.dd||0)>0?'+':''}${x.dd||0}`)}</span><button class="btn xs alt" data-xh="dd1">+</button></div></div>`:'';
 return`<div class="exs"><label class="sm" for="xhS">${sc(`LEAGUE`)}</label><select id="xhS">${leagueOpts}</select></div>
 <div class="sm exl">${sc(`${hmEsc(sel.cf.info)}`)}</div>
 ${foHtmlArrows('exh',tm(x.me,0),tm(x.opp,1))}
 <div class="sm exl exhint">${sc(`Tap a team to change it`)}</div>
 ${sel.id?'':'<div class="stk"><button class="btn xs alt" data-xh="reroll">NEW TEAMS</button></div>'}
 ${devOn()?`<div class="row" style="width:100%;max-width:40em;justify-content:flex-start" role="group" aria-label="Play"><span class="sm">${sc(`PLAY:`)}</span><button class="btn xs ${x.play==='def'?'alt':'sel'}" data-xh="pf" aria-pressed="${x.play!=='def'}">FULL GAME</button><button class="btn xs ${x.play==='def'?'sel':'alt'}" data-xh="pd" aria-pressed="${x.play==='def'}">DEFENSE ONLY (TEST)</button></div>`:''}
 ${devOn()&&x.play==='def'?`<div class="sm exl">${sc(`You defend every snap. Test mode: no league, no stats.`)}</div><div class="row" style="width:100%;max-width:40em;justify-content:flex-start" role="group" aria-label="Auto switch"><span class="sm">${sc(`AUTO SWITCH:`)}</span><button class="btn xs ${x.dfa?'sel':'alt'}" data-xh="da1" aria-pressed="${x.dfa}">ON</button><button class="btn xs ${x.dfa?'alt':'sel'}" data-xh="da0" aria-pressed="${!x.dfa}">OFF</button><span class="sm">${sc(`AFTER THE THROW THE RING JUMPS TO THE NEAREST DEFENDER`)}</span></div>`:''}
 <div class="sm exl exnote">${sc(`${note}`)}</div>
 <div class="stk"><button class="btn alt" data-xh="ol" aria-expanded="${!!(x.on||OL.pre)}">ONLINE: PLAY A FRIEND</button><button class="btn alt" data-xh="more" aria-expanded="${x.more}">${x.more?'HIDE GAME SETTINGS AND TEAM LIST':'GAME SETTINGS AND TEAM LIST'}</button></div>${more}
 ${x.on||OL.pre?olCard():''}
 <div class="abar" role="group" aria-label="Exhibition actions"><button class="btn" data-xh="go">KICK OFF</button></div>`}
/* build the throwaway league save the game will run on */
function xhBuild(){
 const sel=xhLeague();xhTeams(sel);let s;
 if(sel.id){const d=loadSlot(sel.id);if(!d||!d.lg)return null;const p0=S;S=d;try{if(!S.lg.ho){lgOrient(S.lg.sched);S.lg.ho=1}lgSync()}catch(e){}finally{S=p0}s=d}
 else s=lgNew(sel.L,XH.me,true);
 const L=s.lg,t=L.teams[XH.me],keep=sel.id&&XH.me===sel.own;
 L.me=XH.me;s.name=t.name;
 [XH.me,XH.opp].forEach(i=>{const p=XH.ul[XH.src+':'+i],tt=L.teams[i];if(p&&tt){czWd(tt);CZ_C.forEach(([k])=>{tt.wd.sel[k]=Math.max(0,Math.min(p[k],tt.wd[k].length-1))})}}); /* v2.53: the uniforms picked on the EXHIBITION screen go on the throwaway copy */
 if(!keep){s.r={qb:t.off,wr:t.off,rb:t.off,ol:t.off,def:t.def,k:(t.off+t.def)/2};delete s.ro;delete s.uni;s.names=nmRoster()}
 delete s.id;s.sbx=1;s.qLen=XH.q;s.flip=XH.flip;s.diff=XH.diff;s.dd=XH.dd||0;
 return s}
/* v2.50: first launch QUICK START (v2.51: the title screen's QUICK GAME is the same call, xhQuick). Device key pixelPigskin.qs = 1 once the first quick game was started (never in saves, backups or reports). */
const QS_KEY='pixelPigskin.qs';
const xhQsDone=()=>{try{return lsGet(QS_KEY)==='1'}catch(e){return true}};
const xhQsPulse=()=>{try{return !xhQsDone()&&rdVis().length===0}catch(e){return false}}; /* a device with saves never pulses; v2.51: nor while the title screen is up (its QUICK GAME is the quick start there) */
function xhQuick(){try{lsSet(QS_KEY,'1')}catch(e){}USG.q=1;   /* v3.50: usage counts it as a quick game */
 XH.me=null;XH.opp=null;xhGo(true)}
function xhGo(full){
 let s;try{s=xhBuild()}catch(e){s=null}
 if(!s)return;
 const L=s.lg,o=L.teams[XH.opp];
 XH.prev=S;S=s;resetSprites();
 EXH={o:{name:o.name,off:o.off,def:o.def,col:o.col,uni:lgUni(o),id:o.id},home:XH.site,psty:persEx()};
 if(!full&&XH.play==='def'&&devOn())dfoStart(XH.dfa);else startGame()} /* v2.58: PLAY: DEFENSE ONLY (TEST) */
/* back to the home screen's EXHIBITION tab with the real league (if any) loaded again */
function xhLeave(){if(S&&S.sbx){S=XH.prev;XH.prev=null}ctrl.down=false;fx=[];G=null;EXH=null;HOME.tab='ex';HOME.del=null;XH.cache={};resetSprites();renderHome();show(UI.hm||!S?'menu':'xex')}
$('menu').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-xh]');if(!b)return;const v=b.dataset.xh;
 if(v==='go'){xhGo();return}
 if(v==='pers'){persOpen('ex',renderHome);return}
 if(v==='ol')XH.on=!XH.on;
 else if(v==='pf'||v==='pd')XH.play=v==='pd'?'def':'full';
 else if(v==='da1'||v==='da0')XH.dfa=v==='da1';
 else if(v==='more')XH.more=!XH.more;
 else if(/^[ab]-?1$/.test(v)){const sel=xhLeague();xhTeams(sel);const n=sel.L.teams.length,k=v[0],st=+v.slice(1),o=k==='a'?'opp':'me',f=k==='a'?'me':'opp';let nv=(XH[f]+st+n)%n;if(nv===XH[o])nv=(nv+st+n)%n;XH[f]=nv}
 else if(v==='reroll'){XH.drafts[XH.src]=null;XH.ul={}}
 else if(v==='rnd')XH.opp=null;
 else if(v==='d0'||v==='d1'){XH.flip=v==='d1';xhSave()}
 else if(v[0]==='q'){XH.q=+v.slice(1);xhSave()}
 else if(v[0]==='s'&&v.length>1){XH.site=v==='strue'?true:v==='sfalse'?false:null;xhSave()}
 else if(v==='dd-1'||v==='dd1'){XH.dd=clamp((XH.dd||0)+ +v.slice(2),-5,5);xhSave()}
 else if(v[0]==='d'&&v[1]==='l'){XH.diff=clamp(XH.diff+ +v.slice(2),1,10);xhSave()}
 if(v==='reroll'){XH.me=null;XH.opp=null}
 renderHome()});
$('menu').addEventListener('change',e=>{const el=e.target;
 if(el.id==='xhS'){XH.src=el.value;XH.me=null;XH.opp=null;xhSave();renderHome()}
 else if(el.id==='xhM'){XH.me=+el.value;if(XH.opp===XH.me)XH.opp=null;renderHome()}
 else if(el.id==='xhO'){XH.opp=+el.value;if(XH.me===XH.opp)XH.me=null;renderHome()}});
