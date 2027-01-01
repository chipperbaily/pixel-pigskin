
/* ---------- v2.23: STANDARD 8-TEAM league (the glue). The rules live in lg-std.js (the league tool's file, copied unchanged) and the seeded engine in lg-engine.js.
   A Standard league is its own record in the save: S.std (the league tool's record: 8 teams, 23 real starters each, rs, rules, schedule, results, history) and S.stm (my team's index 0..7).
   It is NOT handed to the game's league code (five field names clash: fmt, po, res, hist, teams). Every screen that reads S.lg reads a read-only ADAPTER built from S.std (stdView): a plain object in the game's own league shape,
   kept as S.lg but NON-ENUMERABLE, so it is never saved, never in a backup code or cloud copy, and rebuilt (in place) after every change (stdSync). Simple leagues (S.lg is a real saved object) never go through here.
   S.r, S.ro and S.names (what live play, the upgrade screen and STATS read) are DERIVED from my team's starters whenever the roster changes (stdDerive): the game's own team strength formula.
   A game's score = LGE.game(stub, rs, season, week, gameIndex, rt, home, away, playoff, true) with rt = the team strength plus its edge (STD.effective): the same call and the same numbering as the league tool, so the AI games equal the tool's.
   Regular season: week = position in L.sch (0..13), gameIndex = the pair's position in the week. Playoffs: week = 100 + round, gameIndex = the game's position in the round (1 v 4, then 2 v 3; then the final), the better seed is the home team (hfa true in every game, as the tool does).
   My own game is the hand-played score (or SIM GAME's, from the same stream); every other game of the week or round is the engine's. */
const STD_RULES={"version":"round3","aging":2,"sched":2,"sf":2,"cu":0.5,"sn":1,"positions":[["QB",1],["RB",1],["WR",3],["TE",1],["OL",5],["DL",4],["LB",3],["DB",4],["K",1]],"ratingKeys":{"QB":["arm","acc"],"RB":["run"],"WR":["spd","cat"],"TE":["spd","cat"],"OL":["blk"],"DL":["def"],"LB":["def"],"DB":["def"],"K":["acc","rng"]},"league":{"target":3.7,"burnIn":10,"playoffTeams":4},"potential":{"mean":4.8,"sd":0.75,"min":3,"max":7.2,"posSdMult":{"QB":0.35,"RB":0.35,"WR":1,"TE":1,"OL":1,"DL":1,"LB":1,"DB":1,"K":1},"posShift":{"QB":-0.523,"RB":-0.523,"WR":-0.523,"TE":-0.523,"OL":-0.523,"DL":-0.15,"LB":-0.15,"DB":-0.15,"K":0},"star":{"min":7.5,"max":9.4,"curve":0.9,"chance":{"QB":0.018,"RB":0.018,"WR":0.096,"TE":0.096,"OL":0.018,"DL":0.024,"LB":0.024,"DB":0.027,"K":0.012}}},"rookie":{"ageMin":21,"ageMax":23,"ratingMin":2,"ratingMax":4.6,"potentialPull":0.3,"jitter":0.3,"floor":1.5},"growth":{"peakAge":27,"startAge":21,"maxShare":0.35,"ptLift":0.35,"ptLiftFrom":5,"shareCap":0.95,"noiseSd":0.075,"lateShift":{"QB":3,"K":3}},"decline":{"perYearPastPeak":[0,0.02,0.03,0.05,0.08,0.1,0.2,0.25,0.3,0.4],"floor":1},"xp":{"perGame":2,"perWin":1,"boostPer100":0.5,"maxBoost":0.6},"up":{"mul":1.5,"unitMul":2,"over":2,"aiCr":30,"aiPct":0.8},"retire":{"chanceByAge":{"32":0.03,"33":0.06,"34":0.12,"35":0.25,"36":0.45,"37":0.65},"belowMedianMultiplier":1.8,"forceAge":38,"forceAgeLate":41,"lateShift":{"QB":4,"K":4}},"edge":{"scale":1,"keep":0.4,"sd":0.17,"clamp":0.5}};
const STD=LGSTD.make(LGE);
const FULL=LGFULL.make(LGSTD,LGE);   /* v2.31: the shared lg-full.js is loaded here (bkShape uses FULL.checkFull). v2.60: FULL leagues (full.js) */
/* v2.60: the rules of a FULL league = the Standard rules + the `full` section of the league tool's rules.json (copied unchanged). STD_RULES stays the Standard loader's rules. */
const FULL_RULES=Object.assign(JSON.parse(JSON.stringify(STD_RULES)),{full:{"note":"Rules of the FULL league only (dp 'full'). A Standard league never reads this section. Round 5 option 1: draft + free agency, no money.","bench":{"QB":1,"RB":1,"WR":2,"TE":1,"OL":3,"DL":3,"LB":2,"DB":3,"K":1},"newPlayers":{"potentialMeanShift":-0.8,"starChanceMult":0.7,"backupAge":[21,34]},"draft":{"rounds":3,"classSize":24,"tiers":[{"n":24,"meanShift":0,"sdMult":1}]},"fa":{"signs":2,"minGain":0.05,"poolSize":8,"poolFade":0.2},"value":{"W":{"QB":1,"RB":1,"WR":0.25,"TE":0.25,"OL":0.2,"DL":0.364,"LB":0.364,"DB":0.364,"K":0.02},"pull":[[23,0.5],[26,0.25]]}}});
const STD_STUB={fmt:'NFL'};    /* the engine's lgGame only asks lgCfg(L).noTie; the real lgCfg knows only NFL and COL, so it is handed this stand-in (the playoff games say po = true themselves) */
const STD_CFG={id:'STD',tag:'STANDARD LEAGUE',btn:'STANDARD: 8 TEAMS',nc:1,dv:2,per:4,games:14,byes:0,homeRds:2,noTie:false,spread:1,
 conf:['PIGSKIN LEAGUE'],div:['EAST','WEST'],rnd:['SEMIFINAL','PIGSKIN BOWL'],champ:'PIGSKIN BOWL CHAMPIONS!',
 info:'8 teams with real players - 2 divisions of 4 - 14 games - top 4 make the playoffs.',
 poTxt:'The 4 best records make it: 1 plays 4 and 2 plays 3, then the Pigskin Bowl.',miss:'Only the 4 best of the 8 teams get in.',
 help:'8 teams, each with 23 real starters who grow, age and retire. 14 games - play each week or sim it. The top 4 teams make a 2 round playoff. Win the Pigskin Bowl.'};
/* ----- v2.42 LEAGUE SHAPES (lg-std 1.3): a Standard league may carry L.shape (NFL, COLLEGE or a custom shape; absent = the 8-team league above, nothing stored). The adapter reads the shape: its own format record (stdCfgOf), the conference and division of every team, conference records,
   the playoff brackets (L.po.seeds is a LIST of brackets, alive per bracket) and the bye. The 8-team path is the code that was here before; a league without L.shape goes through exactly the same lines. ----- */
const stdRoundsOf=S=>LGSTD.rounds(S);   /* v2.64 (lg-std 1.6): ALL the playoff rounds, the conference rounds first when CONFERENCE PLAYOFFS is on (the old count was log2 of the national bracket only) */
/* v2.64 (lg-std 1.6): the playoff of a SHAPED league as the screens see it. With CONFERENCE PLAYOFFS the first rounds are the conference brackets (po0.cs; alive is replayed from the results), the national field (po0.seeds) is set after them.
   seeds / alive are what is on show now (the conference brackets until the national field is set, then the national one); round counts ALL rounds played; stage is 'conf' or 'nat' (only with conference playoffs); seed = seed number of every team on show. */
function stdPoReplay(L,po0){
 const SH=L.shape,nG=L.sch.length,seed={};
 const rc=LGSTD.confRounds(SH),total=stdRoundsOf(SH),perB=SH.po/SH.br;let P=1;while(P<perB)P*=2;let nbr=0;while((1<<nbr)<P)nbr++;const b=P-perB;
 const cs=rc?(po0.cs||STD.nextGames(L).cs||[]).map(x=>x.slice()):null,aliveC=cs&&cs.map(x=>x.slice()),pcp=SH.cp|0;let Pc=1;while(Pc<pcp)Pc*=2;const bc=Pc-pcp;
 const nat=po0.seeds&&po0.seeds.length?po0.seeds.map(x=>x.slice()):null,aliveN=nat&&nat.map(x=>x.slice());let round=0;
 for(let r=0;r<total;r++){const rows=L.res.filter(x=>x.wk===nG+r);if(!rows.length)break;round=r+1;const won=new Set(rows.map(x=>x.sc[0]>x.sc[1]?x.h:x.a));
  if(r<rc){for(let c=0;c<aliveC.length;c++)aliveC[c]=aliveC[c].filter((id,ix)=>won.has(id)||(r===0&&ix<bc))}
  else{const rr=r-rc;if(aliveN&&rr<nbr)for(let c=0;c<aliveN.length;c++)aliveN[c]=aliveN[c].filter((id,ix)=>won.has(id)||(rr===0&&ix<b))}}
 const seeds=nat||cs||[],alive=nat?aliveN:aliveC||[];
 seeds.forEach(sd=>sd.forEach((id,i)=>seed[id]=i+1));
 return{seeds,alive,round,seed,stage:rc?(nat?'nat':'conf'):null,cs,aliveC,cc:po0.cc?po0.cc.filter(x=>x!=null):null}}
function stdCfgOf(L){
 const S=L&&L.shape;if(!S)return STD_CFG;
 const rnd=Array.from({length:stdRoundsOf(S)},(_,r)=>STD.roundName(S,r)),grp=S.dv?(S.nc>1?S.nc+' CONFERENCES - ':'')+(S.nc*S.dv)+' DIVISIONS':S.nc>1?S.nc+' CONFERENCES OF '+S.per:'ONE LEAGUE';
 const poTxt=S.k==='NFL'?'7 teams per conference: 4 division winners and 3 wild cards. Seed 1 gets a bye.':S.k==='COLLEGE'?'12 teams: the 6 conference champions (best conference record) + 6 at-large teams. The 4 best champions get a bye.'
  :'THE '+S.po+' BEST TEAMS MAKE IT'+(S.dv?' (DIVISION WINNERS FIRST)':'')+(S.by?', THE TOP '+S.by+' SEED'+(S.by>1?'S':'')+' GET A BYE':'')+'.';
 const opt=(S.pr?' The field is picked from the '+(S.k==='COLLEGE'?'TOP 25 ':'')+'ranking.':'')+(S.cp?' Each conference plays a '+S.cp+' team playoff first.'+(S.pr?' The results count in the ranking. The national playoff is the top '+S.po+' of the ranking after the conference playoffs.':' The conference champions go on to the national playoff.'):'')+(S.co?' A consolation game between the two semifinal losers is played with the final.':'');   /* v2.64 */
 return{id:'STD',tag:STD_CFG.tag,btn:'STANDARD',shape:S.k,sid:S.k==='NFL'?'NFL':S.k==='COLLEGE'?'COL':null,nc:S.nc,dv:S.dv||1,per:S.per,games:S.games,byes:S.by,homeRds:S.hr+LGSTD.confRounds(S),noTie:!!S.noTie,spread:1,one:S.br===1,cfCol:!S.dv&&S.nc>1,
  conf:S.cn.slice(),div:S.dv?S.dn.slice():[''],rnd,champ:S.k==='NFL'?'PIGSKIN BOWL CHAMPIONS!':S.k==='COLLEGE'?'NATIONAL CHAMPIONS!':'LEAGUE CHAMPIONS!',
  info:S.n+' TEAMS WITH REAL PLAYERS · '+grp+' · '+S.games+' GAMES · '+S.po+' TEAM PLAYOFF.',poTxt:poTxt+opt,miss:'ONLY '+S.po+' OF THE '+S.n+' TEAMS GET IN.',
  help:S.n+' teams, each with 23 real starters who grow, age and retire. '+S.games+' games - play each week or sim it. The top '+S.po+' teams make the playoffs.'}}
function stdMean(a){return a.reduce((s,x)=>s+x,0)/(a.length||1)}
function stdR1(x){return Math.round(x*10)/10}
function stdBy(t,pos){return t.ro.filter(p=>p.ps===pos).sort((a,b)=>a.sl-b.sl)}
/* v2.45 INJURIES and the roster. A hurt starter has p.ou (games still to miss). The man who plays for him is the same player 2 lower (never below 1), the exact rule of lg-std's own fillIn/standIn, so a game played by hand uses the numbers the league's sim uses. */
const STD_POS=['QB','RB','WR','TE','OL','DL','LB','DB','K'];
function stdStandIn(p){const d=STD.INJ?STD.INJ.drop:2,rt={};for(const k in p.rt)rt[k]=Math.max(1,Math.round((p.rt[k]-d)*10)/10);return Object.assign({},p,{rt,nm:'STAND-IN '+p.ps,ou:0})}
/* v2.60: a hurt starter is replaced by the next FIT man behind him (a FULL league's backup, his real ratings, tagged fi = the hurt starter's name), else by the stand-in (a Standard league has nobody behind him): the same rule as lg-std's fillIn */
const STD_NS={QB:1,RB:1,WR:3,TE:1,OL:5,DL:4,LB:3,DB:4,K:1};
function stdFitTeam(t){
 if(!t.ro.some(p=>p.ou))return t;
 const by={},rep=new Map();for(const p of t.ro)(by[p.ps]=by[p.ps]||[]).push(p);
 for(const k in by){const l=by[k].slice().sort((a,b)=>a.sl-b.sl),n=STD.STARTERS[k]||0,bench=l.slice(n).filter(p=>!p.ou);
  l.slice(0,n).forEach(p=>{if(p.ou)rep.set(p,bench.length?Object.assign({},bench.shift(),{sl:p.sl,fi:p.nm}):stdStandIn(p))})}
 return Object.assign({},t,{ro:t.ro.map(p=>rep.get(p)||(p.ou?stdStandIn(p):p))})}
/* a scout's grade of the potential: 1 to 5 stars (thresholds from the potentials a new NFL league really holds: the middle half sits at 4.2 to 5.4) */
function stdStars(pt){return pt<3.8?1:pt<4.4?2:pt<5.2?3:pt<6?4:5}
const stdOv=p=>STD.overall(p);
const stdOut=p=>p&&p.ou>0?p.ou|0:0;

/* ----- the read-only adapter: a Standard league in the game's own league shape. Nothing in it is saved. ----- */
function stdView(s){
 const L=s.std,me=s.stm|0,nG=L.sch.length;
 const SH=L.shape,cfg=stdCfgOf(L);
 const teams=L.teams.map((t,i)=>{let d;try{d=STD.derive(t)}catch(e){if(L.dp!=='full')throw e;d={off:0,def:0}}const o={id:i,name:t.nm,conf:SH?t.cf|0:0,div:t.dv,off:d.off,def:d.def,col:{c:t.lk.c,d:t.lk.d}};if(t.lo&&t.lo.wd)o.wd=JSON.parse(JSON.stringify(t.lo.wd));return o});   /* strength WITHOUT the edge (the edge is sim only); v2.42: conference and place from the shape, my own uniforms back from the save */
 const rec=L.teams.map(t=>({w:t.rc[0],l:t.rc[1],t:t.rc[2],pf:t.rc[3],pa:t.rc[4],cw:t.rc[0],cl:t.rc[1]}));                                      /* one conference: every game is a conference game */
 if(SH&&SH.nc>1){rec.forEach(r=>{r.cw=0;r.cl=0});for(const r of L.res){if(r.wk>=nG||L.teams[r.h].cf!==L.teams[r.a].cf)continue;if(r.sc[0]>r.sc[1]){rec[r.h].cw++;rec[r.a].cl++}else if(r.sc[0]<r.sc[1]){rec[r.a].cw++;rec[r.h].cl++}}}
 /* v2.91: PLAYOFF GAMES COUNT IN THE RECORD YOU SEE. The record above (w, l, t, pf, pa) stays the regular season: seeds, order and tie-breaks use it. From the first playoff game on every team also carries x = the same numbers PLUS every playoff game played so far (conference rounds, national rounds, the consolation); the screens show x. Nothing is saved: x is read from L.res every time. */
 {const po=L.res.filter(r=>r.wk>=nG);if(po.length){rec.forEach(r=>{r.x={w:r.w,l:r.l,t:r.t,pf:r.pf,pa:r.pa}});for(const r of po){const H=rec[r.h].x,A=rec[r.a].x;H.pf+=r.sc[0];H.pa+=r.sc[1];A.pf+=r.sc[1];A.pa+=r.sc[0];if(r.sc[0]>r.sc[1]){H.w++;A.l++}else if(r.sc[0]<r.sc[1]){H.l++;A.w++}else{H.t++;A.t++}}}}
 const res=[];let last=-1;
 for(const r of L.res){if(r.wk>=nG)continue;if(r.wk>last)last=r.wk;
  if(r.h===me||r.a===me){const mp=r.h===me?r.sc[0]:r.sc[1],op=r.h===me?r.sc[1]:r.sc[0];res[r.wk]=(mp>op?'W ':mp<op?'L ':'T ')+mp+'-'+op+(s.lnk&&r.src!=='sim'?' H':'')}}
 const scores=last>=0?{w:last+1,games:L.res.filter(r=>r.wk===last).map(r=>s.lnk?[r.h,r.a,r.sc[0],r.sc[1],r.src]:[r.h,r.a,r.sc[0],r.sc[1]])}:null;
 /* v3.00: every playoff game played so far, by round (the week number is games + round): the PLAYOFFS table and SCORES show them, for a team that is out as well as one that is in */
 const poRes=[];{const g={};for(const r of L.res){if(r.wk<nG)continue;(g[r.wk-nG]=g[r.wk-nG]||[]).push(s.lnk?[r.h,r.a,r.sc[0],r.sc[1],r.src]:[r.h,r.a,r.sc[0],r.sc[1]])}Object.keys(g).map(Number).sort((a,b)=>a-b).forEach(k=>poRes.push({r:k,games:g[k]}))}
 let po=null,champ=null;const seed={};
 const po0=L.po||(s.lnk&&L.wk>=nG?(n=>({seeds:n.seeds,cs:n.cs||undefined,ch:null}))(STD.nextGames(L)):null);
 if(SH&&po0){   /* v2.42: a shaped league: seeds are a list of brackets; alive per bracket is replayed from the results (the same walk as lg-std's own playoff plan) */
  const V=stdPoReplay(L,po0);Object.assign(seed,V.seed);
  champ=po0.ch!=null?po0.ch:null;po={seeds:V.seeds,alive:V.alive,round:V.round};if(V.stage){po.stage=V.stage;po.cs=V.cs;po.aliveC=V.aliveC;if(V.cc)po.cc=V.cc}}
 else   /* v2.33: a linked league's record is HQ's: after week 14 the playoffs are not opened yet (L.po null); the seeds come from the standings and nothing is changed */
 if(po0){const seeds=po0.seeds,pr=L.res.filter(r=>r.wk>=nG),r0=pr.filter(r=>r.wk===nG),win=r=>r.sc[0]>r.sc[1]?r.h:r.a;
  seeds.forEach((id,i)=>seed[id]=i+1);
  const round=po0.ch!=null?2:r0.length>=2?1:0;
  const alive=round===0?seeds.slice():round===1?r0.map(win).sort((x,y)=>seeds.indexOf(x)-seeds.indexOf(y)):[po0.ch];
  champ=po0.ch!=null?po0.ch:null;
  po={seeds:[seeds.slice()],alive:[alive],round}}
 /* v2.69: the CURRENT PICTURE of the playoffs while the regular season is still on (L.po stays null, nothing is stored or changed): the field and first-round games as they would be if the season ended now, drawn from the standings by lg-std's own plan on a copy of the league with the week moved to the end. The PLAYOFFS tab shows it with a note. */
 let pv=null;
 if(!po0&&!L.po&&L.wk<nG){try{const n=STD.nextGames(Object.assign({},L,{wk:nG}));
  if(n&&n.kind==='po'&&n.seeds){
   if(SH){const V=stdPoReplay(L,{seeds:n.seeds,cs:n.cs||undefined,ch:null});pv={seeds:V.seeds,alive:V.alive,round:0,seed:V.seed,stage:V.stage,cs:V.cs,aliveC:V.aliveC,wk:L.wk,nx:n}}
   else{const sd={};n.seeds.forEach((id,i)=>sd[id]=i+1);pv={seeds:[n.seeds.slice()],alive:[n.seeds.slice()],round:0,seed:sd,wk:L.wk,nx:n}}}}catch(e){pv=null}}
 const hist=L.hist.map(h=>({s:h.s,id:h.ch}));
 if(champ!=null&&!hist.some(h=>h.s===L.ssn))hist.push({s:L.ssn,id:champ});
 return{name:L.nm,fmt:'STD',cfg,conf:(SH?SH.cn:L.cx&&L.cx.cn?L.cx.cn:STD_CFG.conf).slice(),div:(SH?(SH.dv?SH.dn:['']):L.cx&&L.cx.dn?L.cx.dn:STD_CFG.div).slice(),me,ho:1,teams,sched:L.sch,rec,res,scores,poRes,po,pv,seed,champ,hist,t25:(()=>{try{return STD.poll(L)}catch(e){return null}})()}}   /* v2.64: the TOP 25 poll (lg-std 1.6; null in a league with ties) */   /* v2.42: names of conferences and divisions from the shape (an 8-team league keeps its own in L.cx once edited) */
/* S.r, S.ro, S.names from my starters: QB arm and acc; RB; WR1 to 3 and TE speed and catching; K accuracy and range; the five linemen's average = the O-line number; the eleven defenders' average = the defense number (the game's own formula, the same arithmetic as STD.derive) */
function stdRatingsOf(t){     /* v2.24: one team's S.r / S.ro numbers from its starters (the formulas stdDerive always used); also used for the other teams */
 const tv=stdFitTeam(t),qb=stdBy(tv,'QB')[0],rb=stdBy(tv,'RB')[0],te=stdBy(tv,'TE')[0],wr=stdBy(tv,'WR').slice(0,3),k=stdBy(tv,'K')[0];   /* v2.45: a hurt starter is replaced by his stand-in (his name reads STAND-IN QB ...) */
 const d=STD.derive(t),q=(qb.rt.arm+qb.rt.acc)/2,rc=(wr.reduce((a,w)=>a+w.rt.spd+w.rt.cat,0)+te.rt.spd+te.rt.cat)/8,ol=stdMean(stdBy(tv,'OL').slice(0,5).map(p=>p.rt.blk));
 return{r:{qb:q,wr:rc,rb:rb.rt.run,ol,def:d.def,k:(k.rt.acc+k.rt.rng)/2},
  ro:{qb:{arm:qb.rt.arm,acc:qb.rt.acc},wr:wr.map(w=>({spd:w.rt.spd,cat:w.rt.cat})),te:{spd:te.rt.spd,cat:te.rt.cat},k:{acc:k.rt.acc,rng:k.rt.rng}},
  names:{qb:qb.nm,rb:rb.nm,wr:wr.map(w=>w.nm),te:te.nm,k:k.nm}}}
function stdDerive(s){
 if(s.std.dp==='full'&&s.std.ph!=='reg'&&s.std.ph!=='done'){try{const x=stdRatingsOf(s.std.teams[s.stm|0]);s.r=x.r;s.ro=x.ro;s.names=x.names}catch(e){}return}   /* v2.60: during a Full offseason a roster may have a hole: the ratings stay as they were */
 const x=stdRatingsOf(s.std.teams[s.stm|0]);s.r=x.r;s.ro=x.ro;s.names=x.names}
/* rebuild the adapter IN PLACE (code that holds the old object sees the new numbers) and re-derive my ratings */
function stdSync(s){
 const v=stdView(s),dsc=Object.getOwnPropertyDescriptor(s,'lg');
 if(dsc&&!dsc.enumerable&&s.lg)Object.assign(s.lg,v);else Object.defineProperty(s,'lg',{value:v,writable:true,configurable:true,enumerable:false});
 stdDerive(s);return s}
/* bundle 2: PLAYOFFS BY RANK with CONFERENCE PLAYOFFS: who wins his conference and is not in the national field has no game left. The season stayed open then, with nothing to play: the league could not be opened any more.
   Asked after every playoff win, and when a league is opened (a league that is stuck already goes on). */
function stdOutNow(s){const L=s&&s.std,H=L&&L.shape;if(!H||!H.pr||!H.cp||s.lnk||s.phase!=='playoff'||s.over||!L.po||L.ph!=='reg'&&L.ph!=='done')return false;const n=STD.nextGames(L);
 if(n.kind==='po'&&n.pairs.some(p=>p.includes(s.stm)))return false;if(L.po.ch==null&&!(n.stage==='nat'&&!n.seeds.some(b=>b.includes(s.stm))))return false;s.over=L.po.ch===s.stm?'champ':'elim';return true}
function stdAttach(s){if(!(s&&s.std&&typeof s.std==='object'&&s.std.teams))return s;stdSync(s);try{stdOutNow(s)}catch(e){quiet('std:stdAttach',e)}return s}

/* v2.42: what was edited on the adapter (a team's name, its colors, my own uniforms, the league's name, the names of conferences and divisions) goes back into the league record. A wardrobe is only kept when it holds a uniform of your own, a worn style other than HOME, or a color you picked on a built style (v2.70); otherwise the standard ones are rebuilt from the colors. */
/* v2.75: ONE team's look goes back into the league record (the part of stdLookBack that is per team). A pick made on the face-off sheet saves only that team, so a team that was dressed AWAY in memory for a past game is never kept by accident. */
function stdLookTeam(std,L,i){
 const t=L&&L.teams&&L.teams[i],x=std&&std.teams&&std.teams[i];if(!t||!x)return;
 x.nm=String(t.name||x.nm).slice(0,15);x.lk={c:t.col.c,d:t.col.d};
 let own=false;if(t.wd){try{own=czOwnOf(t.wd).length>0||CZ_C.some(([k])=>t.wd.sel[k]>0)||czEditsOf(t.wd).length>0||(Array.isArray(t.wd.e)&&t.wd.e.length>0)||!!t.wd.third}catch(e){}}   /* v2.70: also when a color was picked on a built style */
 if(own)x.lo={wd:JSON.parse(JSON.stringify(t.wd))};else delete x.lo}
function stdLookBack(std,L){
 if(!std||!L||!L.teams||L.teams.length!==std.teams.length)return;
 L.teams.forEach((t,i)=>stdLookTeam(std,L,i));
 std.nm=String(L.name||std.nm).slice(0,16);
 const SH=std.shape;
 if(SH){SH.cn=L.conf.slice(0,SH.nc);if(SH.dv)SH.dn=L.div.slice(0,SH.dv)}
 else if(L.conf[0]!==STD_CFG.conf[0]||L.div.join('|')!==STD_CFG.div.join('|'))std.cx={cn:L.conf.slice(0,1),dn:L.div.slice(0,2)};else delete std.cx}

/* ----- creating a league: ONE Math.random draw (the league's rs); everything else comes from it ----- */
/* v2.55: a new league never starts with a very weak quarterback (owner, Nov 25, 2026: it does not play well). Every QB below 3 out of 10 in ARM or ACCURACY is raised to 3.0 (potential at least 3.0 too). Only at the start; nothing else about the league changes. */
const STD_QB_MIN=3;
function stdQbFloor(std){let n=0;for(const t of std.teams)for(const p of t.ro){if(p.ps!=='QB')continue;let c=false;for(const k of STD_RULES.ratingKeys.QB)if(p.rt[k]<STD_QB_MIN){p.rt[k]=STD_QB_MIN;c=true}if(p.pt<STD_QB_MIN){p.pt=STD_QB_MIN;c=true}if(c)n++}return n}
function stdDraft(name,spec,full){
 const rs=(Math.random()*4294967296)>>>0,std=full?FULL.makeFullLeague(rs,{rules:FULL_RULES,shape:spec}):STD.makeLeague(rs,STD_RULES,undefined,spec);stdQbFloor(std);   /* v2.60: full = a FULL league (40 players a team) */std.nm=name||'PIXEL LEAGUE';   /* v2.42: spec = 'NFL', 'COLLEGE', a custom {teams,conferences,divisions,games,playoff} or nothing (8 teams); STD.shapeOf(spec) says first whether it can be made */
 const v=stdView({std,stm:0});Object.defineProperty(v,'_std',{value:std});return v}
function stdNew(L,me){
 const std=L._std;stdLookBack(std,L);std.nm=L.name||'PIXEL LEAGUE';
 S={name:std.teams[me].nm,ci:0,season:std.ssn,week:0,w:0,l:0,t:0,credits:3,phase:'reg',round:0,over:null,champs:0,qLen:qkFirstQ(),last:'',std,stm:me,stx:{relief:1,drv:1}};   /* v2.25: a NEW Standard league starts with RELIEF ON. v2.41: and with NEW opponent drives */
 stdSync(S);save()}

/* ----- games ----- */
function stdRt(L){const e=L.teams.map(t=>STD.effective(t,L.rules));return id=>e[id]}     /* strength + edge: what every sim game uses */
const stdGame=(L,rt,wk,gi,h,a,po,hfa)=>STD.game(L,rt,wk,gi,h,a,po,hfa===undefined?true:hfa);   /* v3.39: lg-std 1.9 is the one score call (engine game + regular-season overtime for a level score) */ /* was: LGE.game(L.shape&&L.shape.noTie?{fmt:'COL'}:STD_STUB,L.rs,L.ssn,wk,gi,rt,h,a,po,...) */   /* v2.42: a no-tie shape uses the engine's no-tie format, a later playoff round is played at a neutral park (hfa null) */
/* v2.31: what to play next comes from the shared lg-std (STD.nextGames): the playoff round (0 = semifinals, 1 = the final) and its pairs, better seed first (the home team); [] when no playoff round is open */
const stdRound=L=>{const n=STD.nextGames(L);return n.kind==='po'?n.round:0};
/* v2.83 (lg-std 1.7): a 4-team playoff (shape.co) adds a CONSOLATION game, the two semifinal losers, as the second game of the last round. Returns my pair's index in the open playoff round when it is the consolation (1), else -1. A player who loses the semifinal now has this game left to play. */
function stdConsGi(){const L=S&&S.std;if(!L||!L.shape||!L.shape.co||!L.po||L.po.ch!=null)return -1;const n=STD.nextGames(L);if(n.kind!=='po'||!n.cons||n.pairs.length<2)return -1;   /* only the last round has the consolation */return n.pairs.findIndex(p=>p.includes(S.stm))===1?1:-1}
function stdPoPairs(L){
 if(L.po?L.po.ch!=null:!(S&&S.lnk))return[];
 const n=STD.nextGames(L);return n.kind==='po'?n.pairs:[]}
/* my result goes into the week; every other game of the week is the engine's, from its own stream (week position, pair position). v2.31: the shared lg-std does the recording (STD.playWeekWith); a SIM GAME is simply no entry. */
function stdFinishWeek(w,mp,op,src){
 const L=S.std,me=S.stm,pr=L.sch[w].find(([h,a])=>h===me||a===me),opp=pr[0]===me?pr[1]:pr[0];
 STD.playWeekWith(L,src==='sim'?[]:[{a:me,b:opp,pa:mp,pb:op,src:src||'hand'}]);
 S.week=w+1;stdSync(S);lgSync()}
function stdEndRegular(){
 const L=S.std;
 if(L.shape){const pl=STD.nextGames(L);L.po={seeds:pl.seeds,ch:null,ru:null};if(pl.cs)L.po.cs=pl.cs}   /* v2.64: with conference playoffs the national seeds are [] until the conference rounds are done (the plan carries the conference brackets in cs) */
 else L.po={seeds:STD.rank(L,0).slice(0,L.rules.league.playoffTeams),ch:null,ru:null};
 L.wk=L.sch.length;stdSync(S);
 if(L.shape){   /* v2.42: a bye seed's rounds are played at once. v2.64: so are the conference rounds I am not in; I am out when the national field is set without me, or when the end comes first */
  let g=0,mine=false;
  while(L.po.ch==null&&g++<16){const n=STD.nextGames(L);if(n.kind!=='po')break;
   if(n.pairs.some(p=>p.includes(S.stm))){mine=true;break}
   if(n.stage!=='conf'&&n.seeds.length&&!n.seeds.some(b=>b.includes(S.stm)))break;
   stdPoRound(null)}
  if(!mine){stdSimRestPo();S.over='missed';return}
  S.phase='playoff';S.round=S.lg.po?S.lg.po.round:0;return}
 if(!L.po.seeds.includes(S.stm)){stdSimRestPo();S.over='missed';return}
 S.phase='playoff';S.round=0}
/* one whole playoff round; hum = my result {mp,op,src} when I am in it. v2.31: STD.playoffRoundWith records it, plays the other game and sets champion, runner-up, phase and week on the final. */
function stdPoRound(hum){
 const L=S.std,me=S.stm;let hs=[];
 if(hum&&hum.src!=='sim'){const pr=STD.nextGames(L).pairs.find(([h,a])=>h===me||a===me);if(pr)hs=[{a:me,b:pr[0]===me?pr[1]:pr[0],pa:hum.mp,pb:hum.op,src:hum.src||'hand'}]}
 STD.playoffRoundWith(L,hs);
 if(L.shape&&hum){let g=0;while(L.po.ch==null&&g++<16){const n=STD.nextGames(L);if(n.kind!=='po'||n.pairs.some(p=>p.includes(me)))break;STD.playoffRoundWith(L,[])}}   /* v2.64: after my game, the rounds I sit out (a national bye after the conference rounds) are played at once */
 stdSync(S)}
function stdSimRestPo(){let g=0;while(S.std.po&&S.std.po.ch==null&&g++<8)stdPoRound(null)}
/* SIM GAME of my own game: the same stream and pair order the league tool (or another device) uses for it. Returns [my score, their score]. */
function stdSimMy(po){
 const L=S.std,me=S.stm,rt=stdRt(L),nx=po?STD.nextGames(L):null,wk=po?100+stdRound(L):S.week,pairs=po?nx.pairs:L.sch[S.week],gi=pairs.findIndex(g=>g[0]===me||g[1]===me),g=pairs[gi],sc=stdGame(L,rt,wk,gi,g[0],g[1],!!po,po&&nx.hfa!==undefined?nx.hfa:true);
 return g[0]===me?[sc[0],sc[1]]:[sc[1],sc[0]]}
/* standings order for the screens: the tool's own order (record, points difference, seeded draw), so the table and the playoff seeds always agree */
const stdOrder=ids=>{const L=S.std,H=L.shape;
 if(H&&!H.dv&&H.nc>1&&ids.length===H.per){for(const c of STD.standings(L,0).conf)if(ids.every(i=>c.includes(i)))return c.slice()}   /* v2.42: a conference with no divisions is ordered by its conference record (lg-std's standings) */
 return STD.rank(L,0).filter(i=>ids.includes(i))}

/* ----- v2.45 YOUR PLAYERS: what the offseason did to MY starters. A snapshot of my roster before it (id -> [position, name, age, overall]); after it, the roster is compared with the snapshot: better and worse (a change of 0.1 or more), retired (in the snapshot, not on the roster) and rookies (on the roster, not in the snapshot). S.pv keeps last season's overalls for the arrows on the roster screen; S.yp is the list the hub shows until the first game of the new season. Both are saved with the league (an older save has neither: no arrows, no list). ----- */
function stdSnap(t){const o={};for(const p of t.ro)o[p.id]=[p.ps,p.nm,p.ag|0,Math.round(stdOv(p)*100)/100,p.sl|0];return o}   /* v3.45: [4] = depth slot (for the key players before the offseason) */
function stdYourSet(s,snap,season){
 const t=s.std.teams[s.stm|0],up=[],dn=[],rk=[],pv={},ids=new Set(t.ro.map(p=>p.id));
 for(const id in snap)pv[id]=snap[id][3];
 for(const p of t.ro){const o=snap[p.id];if(!o){rk.push([p.ps,p.nm,stdStars(p.pt),p.id]);continue}
  const d=Math.round((stdOv(p)-o[3])*10)/10,nv=Math.round(stdOv(p)*10)/10;if(d>=.1)up.push([p.ps,p.nm,d,p.id,nv]);else if(d<=-.1)dn.push([p.ps,p.nm,d,p.id,nv])}   /* v3.45: [3] id, [4] the new rating (KEY PLAYERS recap) */
 const old=new Set((s.std.rtd||[]).filter(x=>x[0]===season).map(x=>x[1])),yr=s.std.rules&&s.std.rules.age===false?0:1,rt=Object.keys(snap).filter(id=>!ids.has(id)).map(id=>[snap[id][0],snap[id][1],snap[id][2]+yr,id,snap[id][3],...(old.has(id)?[]:[1])]);   /* v6.75: the age he left with (the snapshot is from before his birthday); [5] = 1: he was cut, he didn't retire */
 up.sort((a,b)=>b[2]-a[2]);dn.sort((a,b)=>a[2]-b[2]);
 s.pv=pv;s.yp={s:season,up,dn,rt,rk,kw:[...kpSnap(snap)]}}
/* ----- the offseason (my team included): aging, growth, XP, retirement, rookies, edges. Returns nothing; the hub shows one line about my starters. ----- */
function stdNewSeason(){
 if(S.lnk)return;   /* v2.33: in a linked league the COMMISSIONER runs the offseason; the game only pulls it */
 if(S.std.dp==='full')return xoStart();   /* v2.60: a Full league has its own offseason screens (full.js) */
 const L=S.std,me=S.stm;
 if(L.po&&L.po.ch==null)stdSimRestPo();
 bxFold(S); /* v2.86: this season's box scores go onto each player's career (cs) and their key is deleted, before the offseason changes the roster */
 const snap=stdSnap(L.teams[me]),season=L.ssn;
 if(!L.rules.up)S.upw=1;   /* v2.94: an older league gets the new upgrade rules in this offseason (lg-std adds rules.up); the hub says so once */
 const rep=STD.offseason(L,STD.newCtx(),{humans:[me]}).report[me],n=rep.rookies.length;   /* v2.31: the count comes from the offseason's own report */
 S.season=L.ssn;S.week=0;S.w=S.l=S.t=0;S.phase='reg';S.round=0;S.over=null;S.credits+=CR_EARN.season;
 S.last=L.rules.age===false?'Season '+S.season+' · no aging in this league, your roster is unchanged.':'Offseason - '+(n?n+' of your starters retired, '+n+(n>1?' rookies joined':' rookie joined'):'None of your starters retired');   /* v3.43 */
 stdYourSet(S,snap,season);stdSync(S);save();renderHub()}

/* ----- credits: an upgrade raises the player (or EACH starter of a unit) by 1.0, never past his potential ----- */
function stdTarget(kind,key){
 const t=S.std.teams[S.stm];
 if(kind==='up'){
  if(key==='rb')return{ps:[stdBy(t,'RB')[0]],rk:'run'};
  if(key==='ol')return{ps:stdBy(t,'OL').slice(0,5),rk:'blk'};
  if(key==='def')return{ps:[...stdBy(t,'DL').slice(0,4),...stdBy(t,'LB').slice(0,3),...stdBy(t,'DB').slice(0,4)],rk:'def'}
  return null}
 const q=key.split('.'),rk=q[q.length-1];
 if(q[0]==='qb')return{ps:[stdBy(t,'QB')[0]],rk};
 if(q[0]==='wr')return{ps:[stdBy(t,'WR')[+q[1]]],rk};
 if(q[0]==='te')return{ps:[stdBy(t,'TE')[0]],rk};
 if(q[0]==='k')return{ps:[stdBy(t,'K')[0]],rk};
 return null}
const stdCap=p=>{const R=upNew();return R?STD.upCap(R,p):p.pt};   /* v2.94: the most credits can lift him to: potential + 2 (never past 10) when the league has the new upgrade rules, else his potential */
const stdCanUp=(kind,key)=>{const x=stdTarget(kind,key);return!!x&&x.ps.every(Boolean)&&x.ps.some(p=>p.rt[x.rk]<stdCap(p)-1e-9)};
/* returns true when bought (credits taken); false with a plain message when nobody in the target can rise */
function stdBuy(kind,key,cost){
 if(S.lnk)return lnBuy(kind,key,cost);   /* v2.33: a linked league spends credits through lk.js */
 const x=stdTarget(kind,key);
 if(!stdCanUp(kind,key)){const w=upNew()?'TRAINING LIMIT':'POTENTIAL';notice(x&&x.ps.length>1?'ALL THESE PLAYERS ARE AT THEIR '+w:'THIS PLAYER IS AT HIS '+w);return false}
 const b0=x.ps.reduce((s,p)=>s+p.rt[x.rk],0)/x.ps.length;
 for(const p of x.ps)p.rt[x.rk]=Math.max(p.rt[x.rk],Math.min(10,stdR1(Math.min(stdCap(p),p.rt[x.rk]+1))));
 try{usgUp(kind==='up'?key:String(key).split('.').slice(-2).join('.'),cost,b0,x.ps.reduce((s,p)=>s+p.rt[x.rk],0)/x.ps.length)}catch(e){}   /* v3.50 usage */
 S.credits-=cost;stdSync(S);save();return true}

/* ----- v2.24 TEAM POWER: what the opponent's difficulty shift reads in a Standard league = how far my team is above the league, in credits ----- */
/* the cost table for a rating that may have decimals: the same cumulative table as upSpent (4 = 0, 5 = 3, 6 = 7, 7 = 12 ...), straight line between the whole steps. Whole ratings give exactly the old numbers. (upSpent itself counts a whole step as soon as a rating is past a whole number: 4.1 already costs 3. Simple leagues only have whole ratings, so it is left as it is there.) */
function stdCost(v){if(!(v>4))return 0;let t=0,r=4;while(r+1<=v){t+=upOld(r);r++}return t+(v-r)*upOld(r)}
/* the same ratings upSpent reads (RB, O-line, defense, QB arm and acc, WR1-3 speed and catching; TE and kicker are not counted today) through the cost table */
function stdSpent(x,f){f=f||stdCost;let t=f(x.r.rb)+f(x.r.ol)+f(x.r.def)+f(x.ro.qb.arm)+f(x.ro.qb.acc);for(let i=0;i<3;i++)t+=f(x.ro.wr[i].spd)+f(x.ro.wr[i].cat);return t}
/* the average of the OTHER 7 teams, rating by rating (same shape as S.r / S.ro), worked out fresh from the league each time (nothing saved). The edge (ed) is not part of it. */
function stdLeagueAvg(s){
 s=s||S;const rs=s.std.teams.filter((t,i)=>i!==(s.stm|0)).map(stdRatingsOf),av=f=>stdMean(rs.map(f));
 return{r:{qb:av(x=>x.r.qb),wr:av(x=>x.r.wr),rb:av(x=>x.r.rb),ol:av(x=>x.r.ol),def:av(x=>x.r.def),k:av(x=>x.r.k)},
  ro:{qb:{arm:av(x=>x.ro.qb.arm),acc:av(x=>x.ro.qb.acc)},wr:[0,1,2].map(i=>({spd:av(x=>x.ro.wr[i].spd),cat:av(x=>x.ro.wr[i].cat)})),te:{spd:av(x=>x.ro.te.spd),cat:av(x=>x.ro.te.cat)},k:{acc:av(x=>x.ro.k.acc),rng:av(x=>x.ro.k.rng)}}}}
/* v2.25 RELIEF: the per-league option "EASIER GAMES FOR A WEAK TEAM". It lives in its own save field S.stx = {relief: 0 or 1} (next to S.stm), not in S.std. A save without the field is OFF. */
function stdRelief(s){s=s||S;return!!(s&&s.std&&s.stx&&s.stx.relief)}
function stdSetRelief(on,s){s=s||S;s.stx=Object.assign({},s.stx,{relief:on?1:0}); /* v2.29: keeps S.stx.drv */if(s===S){try{save()}catch(e){}lnXMark(s)}return s.stx.relief}
/* the cost table with RELIEF: under 4 the line goes on at the slope of its first step (upCost(4) = 3 credits per rating point: 3 = -3, 2 = -6, 1 = -9); 4 and above exactly stdCost */
function stdCostR(v){return v<4?upOld(4)*(v-4):stdCost(v)}
/* credits-equivalent of my team against the league average. RELIEF OFF (v2.24, unchanged): never below 0. RELIEF ON: signed, below 0 for a team weaker than the league, and equal to the OFF number when every rating (mine and the league's) is 4 or more. */
function stdPower(s){s=s||S;
 if(stdRelief(s))return stdSpent({r:s.r,ro:s.ro},stdCostR)-stdSpent(stdLeagueAvg(s),stdCostR);
 return Math.max(0,stdSpent({r:s.r,ro:s.ro})-stdSpent(stdLeagueAvg(s)))}
