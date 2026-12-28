/* lg-engine.js (v2.22): THE SHARED LEAGUE ENGINE. Pure: no S, G, DOM, localStorage or window, no UI function. Everything comes in as arguments
   (the league object L, the season, a function rt(id) that returns a team's {off,def}, the human result(s) of the week).
   The game build includes this text inside its IIFE before lg.js; Node, the league tool and HQ load the same text with require() (the guard at the end).
   Every random draw that decides a league game comes from ONE stream per game: lgMulberry32(lgSeedFor(leagueSeed, season, week, gameIndex)).
   One game's draws depend ONLY on those four numbers (never on call order, on how many games ran before it, or on the human's result).
   gameIndex = the pair's position in L.sched[week]; playoffs: week = 100 + round, gameIndex = the game's position in lgPoGames(L).
   leagueSeed = lgLeagueSeed(L): a numeric L.seed if there is one, otherwise a hash of this season's schedule (nothing is saved).
   League CREATION (names, ratings, colors, the schedule) is not here: it keeps Math.random in the game's lg.js. */
const LGE=(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* v1.63: two league formats. NFL = 32 teams / 2 conferences / 8 divisions / 17 games / 14-team playoff.
   COLLEGE = 60 teams / 6 conferences of 10 / 12 games (9 conference + 3 non-conference) / 12-team playoff
   (6 conference champions + 6 at-large, the 4 best champions get a bye, reseeded each round). L.fmt picks the format (old saves have none = NFL).
   Team ids: id = conf*perConf + div*per + slot. */
const LGF={
 NFL:{id:'NFL',tag:'NFL FORMAT',btn:'NFL: 32 TEAMS',nc:2,dv:4,per:4,games:17,byes:1,homeRds:3,noTie:false,spread:1,
  conf:['PIXEL CONF','GRIDIRON CONF'],div:['NORTH','SOUTH','EAST','WEST'],
  rnd:['WILD CARD','DIVISIONAL','CONF FINAL','PIGSKIN BOWL'],champ:'PIGSKIN BOWL CHAMPIONS!',
  info:'2 CONFERENCES - 8 DIVISIONS - 17 GAMES - 14 TEAM PLAYOFF.',
  poTxt:'7 TEAMS PER CONFERENCE: 4 DIVISION WINNERS AND 3 WILD CARDS. SEED 1 GETS A BYE.',miss:'ONLY 7 TEAMS PER CONFERENCE GET IN.',
  help:'17 GAMES - PLAY EACH WEEK OR SKIP IT. 4 DIVISION WINNERS + 3 WILD CARDS PER CONFERENCE MAKE THE PLAYOFFS, SEED 1 GETS A BYE. WIN THE PIGSKIN BOWL.'},
 COL:{id:'COL',tag:'COLLEGE FORMAT',btn:'COLLEGE: 60 TEAMS',nc:6,dv:1,per:10,games:12,byes:4,homeRds:1,noTie:true,spread:1.3,
  conf:['ATLANTIC','LAKES','MOUNTAIN','PACIFIC','SOUTHERN','PLAINS'],div:[''],
  rnd:['FIRST ROUND','QUARTERFINAL','SEMIFINAL','NATIONAL TITLE'],champ:'NATIONAL CHAMPIONS!',
  info:'6 CONFERENCES OF 10 - 12 GAMES (9 CONFERENCE + 3 NON-CONFERENCE) - 12 TEAM PLAYOFF.',
  poTxt:'12 TEAMS: THE 6 CONFERENCE CHAMPIONS (BEST CONFERENCE RECORD) + 6 AT-LARGE TEAMS. THE 4 BEST CHAMPIONS GET A BYE.',miss:'ONLY 12 OF THE 60 TEAMS GET IN.',
  help:'12 GAMES - 9 IN YOUR CONFERENCE, 3 NON-CONFERENCE. THE 6 CONFERENCE CHAMPIONS + 6 AT-LARGE TEAMS MAKE THE 12-TEAM PLAYOFF, THE 4 BEST CHAMPIONS GET A BYE. WIN THE NATIONAL TITLE.'}};
const lgCfg=L=>LGF[(L&&L.fmt)||'NFL'],lgN=c=>c.nc*c.dv*c.per;

/* ----- the seeded generator and the per-game seed ----- */
/* mulberry32: a 32-bit seed in, a function out that returns numbers in [0,1) */
function lgMulberry32(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
/* seedFor: four numbers in, one 32-bit seed out (a murmur-style mix; the same on every device) */
function lgSeedFor(leagueSeed,season,week,gameIndex){
 let h=(leagueSeed>>>0)^0x9E3779B9;
 for(const v of[season,week,gameIndex]){h^=(v|0)+0x7F4A7C15;h=Math.imul(h^(h>>>16),0x85EBCA6B);h=Math.imul(h^(h>>>13),0xC2B2AE35);h^=h>>>16}
 return h>>>0}
/* the league's seed number: a numeric L.seed if the league has one (the game's L.seed is the playoff seed MAP, an object, so it never counts), else an FNV-1a hash of the team count and this season's schedule. Never saved. */
function lgLeagueSeed(L){
 if(typeof L.seed==='number'&&isFinite(L.seed))return L.seed>>>0;
 let h=0x811C9DC5;const add=v=>{v|=0;h=Math.imul(h^(v&255),0x01000193);h=Math.imul(h^((v>>>8)&255),0x01000193)};
 add(L.teams.length);const S=L.sched||[];for(const rd of S){add(1000+rd.length);for(const g of rd){add(g[0]);add(g[1])}}
 return h>>>0}

/* ----- the game ----- */
const lgGauss=rng=>(rng()+rng()+rng()-1.5)*2;     /* about N(0,1), fed by a stream; as the game always had it */
/* A, B = {off,def}; noTie = playoffs or a no-tie format; hfa: true = A is the home team, false = B is, null/undefined = neutral (v1.56) */
function lgSim(A,B,noTie,hfa,rng){
 const mu=(o,d)=>clamp(22+(o-d)*2.4,6,40),h=hfa===true?1.2:hfa===false?-1.2:0;
 let pa=clamp(Math.round(mu(A.off,B.def)+h+lgGauss(rng)*6),0,56),pb=clamp(Math.round(mu(B.off,A.def)-h+lgGauss(rng)*6),0,56);
 if(noTie&&pa===pb){if(rng()<.5)pa+=3;else pb+=3}
 return[pa,pb]}
/* one league game with its own stream (a = first team of the pair, b = second) */
function lgGame(L,ls,season,week,gi,rt,a,b,po,hfa){
 return lgSim(rt(a),rt(b),!!(po||lgCfg(L).noTie),hfa,lgMulberry32(lgSeedFor(ls,season,week,gi)))}

/* ----- records and standings ----- */
function lgRecGame(L,a,b,pa,pb){const R=L.rec;R[a].pf+=pa;R[a].pa+=pb;R[b].pf+=pb;R[b].pa+=pa;
 if(pa>pb){R[a].w++;R[b].l++}else if(pb>pa){R[b].w++;R[a].l++}else{R[a].t++;R[b].t++}
 if(L.teams[a].conf===L.teams[b].conf){if(pa>pb){R[a].cw=(R[a].cw||0)+1;R[b].cl=(R[b].cl||0)+1}else if(pb>pa){R[b].cw=(R[b].cw||0)+1;R[a].cl=(R[a].cl||0)+1}}}
const lgPct=r=>{const g=r.w+r.l+r.t;return g?(r.w+r.t/2)/g:0};
const lgCP=r=>{const g=(r.cw||0)+(r.cl||0);return g?(r.cw||0)/g:0};
function lgOrder(L,ids,ov){const R=L.rec,cf=!ov&&lgCfg(L).id==='COL';return ids.slice().sort((a,b)=>(cf?lgCP(R[b])-lgCP(R[a]):0)||lgPct(R[b])-lgPct(R[a])||(R[b].pf-R[b].pa)-(R[a].pf-R[a].pa)||R[b].pf-R[a].pf||a-b)}
const lgDivIds=(cf,c,d)=>Array.from({length:cf.per},(_,i)=>c*cf.per*cf.dv+d*cf.per+i);

/* ----- a regular-season week ----- */
/* hum = the human results of the week as a list of [a,b,pa,pb] (empty, one, or several). They are recorded as given; every other game of L.sched[week] is simulated from its own stream. Returns the week's games, human games first, then the others in schedule order. rt(id) returns {off,def}. */
function lgPlayWeek(L,w,season,rt,hum){
 hum=hum||[];const games=[],busy=new Set(),ls=lgLeagueSeed(L);
 for(const[a,b,pa,pb]of hum){lgRecGame(L,a,b,pa,pb);games.push([a,b,pa,pb]);busy.add(a);busy.add(b)}
 L.sched[w].forEach(([a,b],i)=>{if(busy.has(a)||busy.has(b))return;const[pa,pb]=lgGame(L,ls,season,w,i,rt,a,b,false,true);lgRecGame(L,a,b,pa,pb);games.push([a,b,pa,pb])});
 return games}

/* ----- playoffs: 7 seeds per conference, seed 1 gets a bye (college: 12 teams) ----- */
function lgSeedPO(L){
 const cf=lgCfg(L),seeds=[[],[]];L.seed={};
 if(cf.id==='COL'){
  const champs=lgOrder(L,Array.from({length:cf.nc},(_,k)=>lgOrder(L,lgDivIds(cf,k,0))[0]),true);
  const rest=lgOrder(L,L.teams.map(t=>t.id).filter(i=>!champs.includes(i)),true).slice(0,12-cf.nc);
  const sd=[...champs.slice(0,cf.byes),...lgOrder(L,[...champs.slice(cf.byes),...rest],true)];
  sd.forEach((id,i)=>L.seed[id]=i+1);L.po={seeds:[sd],alive:[sd.slice()],round:0,cc:champs};return}
 for(let c=0;c<2;c++){
  const win=[0,1,2,3].map(d=>lgOrder(L,lgDivIds(cf,c,d))[0]),ws=lgOrder(L,win);
  const rest=lgOrder(L,Array.from({length:16},(_,i)=>c*16+i).filter(i=>!win.includes(i)));
  seeds[c]=[...ws,...rest.slice(0,3)];seeds[c].forEach((id,i)=>L.seed[id]=i+1)}
 L.po={seeds,alive:[seeds[0].slice(),seeds[1].slice()],round:0}}
function lgPoGames(L){
 const P=L.po,r=P.round,a=P.alive,o=[];
 if(lgCfg(L).id==='COL'){const x=a[0],n=x.length,k=r===0?4:n/2;for(let i=0;i<k;i++)o.push(r===0?[x[4+i],x[11-i]]:[x[i],x[n-1-i]]);return o}
 if(r===3)o.push([a[0][0],a[1][0]]);
 else for(let c=0;c<2;c++){const x=a[c];if(r===0)o.push([x[1],x[6]],[x[2],x[5]],[x[3],x[4]]);else if(r===1)o.push([x[0],x[3]],[x[1],x[2]]);else o.push([x[0],x[1]])}
 return o}
/* play one whole round. hum = the human decisions as a list of {id,win}: a game with a human team is decided by that entry (win = the human team wins); every other game is simulated from its own stream (week key 100+round). */
function lgPoRound(L,season,rt,hum){
 const P=L.po,cf=lgCfg(L),win=new Set(),ls=lgLeagueSeed(L);hum=hum||[];
 lgPoGames(L).forEach(([a,b],i)=>{const h=hum.find(x=>x.id===a||x.id===b);
  if(h)win.add(h.win?h.id:(h.id===a?b:a));
  else{const[pa,pb]=lgGame(L,ls,season,100+P.round,i,rt,a,b,true,P.round<cf.homeRds?true:null);win.add(pa>pb?a:b)}});
 if(P.round===3){L.champ=[...win][0];L.hist.push({s:season,id:L.champ})}
 else for(let c=0;c<P.alive.length;c++)P.alive[c]=P.alive[c].filter((i,ix)=>win.has(i)||(P.round===0&&ix<cf.byes)).sort((x,y)=>L.seed[x]-L.seed[y])
 P.round++}
function lgSimRestPo(L,season,rt,hum){while(L.po.round<=3)lgPoRound(L,season,rt,hum)}

return{LGF,cfg:lgCfg,n:lgN,mulberry32:lgMulberry32,seedFor:lgSeedFor,leagueSeed:lgLeagueSeed,gauss:lgGauss,sim:lgSim,game:lgGame,recGame:lgRecGame,pct:lgPct,cp:lgCP,order:lgOrder,divIds:lgDivIds,playWeek:lgPlayWeek,seedPO:lgSeedPO,poGames:lgPoGames,poRound:lgPoRound,simRestPo:lgSimRestPo}})();
if(typeof module!=='undefined'&&module.exports)module.exports=LGE;   /* Node, the league tool and HQ load this same text; inside the game's IIFE `module` does not exist and this line does nothing */
