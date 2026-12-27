
/* ---------- NFL-format leagues (v1.40) ----------
   A league (S.lg) has 32 teams, 2 conferences and 8 divisions (4 teams each), a 17-game season, and
   a 14-team playoff (7 per conference). Teams are ids 0..31: id = conf*16 + div*4 + slot.
   The other 15 games of every week are simulated from team ratings; your own game is played by hand
   or simulated. Season: 6 division games (each rival twice), 6 games against the other 3 divisions in
   your conference (one team each from 6 of the 12), and 5 against the other conference. */
const LG_CITY=['HARBOR','PRAIRIE','GRANITE','MESA','LAKESIDE','SUMMIT','BAYOU','REDWOOD','NEON','IRON','COASTAL','CANYON','TIMBER','DESERT','AMBER','BLUFF','CEDAR','DELTA','EMBER','FROST','GLACIER','HIGHLAND','ISLAND','JADE','MARSH','NORTHERN','ORCHARD','PINE','QUARRY','RIDGE','SILVER','SUNSET','THUNDER','VALLEY','WILLOW','COPPER','CRIMSON','DUSTY','MAPLE','OAK'];
const LG_MASC=['HAWKS','FOXES','GIANTS','SCORPIONS','LOONS','YETIS','BARONS','RANGERS','KNIGHTS','OXEN','COMETS','COBRAS','BADGERS','DRAGONS','WOLVES','BISON','OTTERS','LYNX','MARLINS','MOOSE','PIRATES','ROCKETS','SHARKS','STAGS','VIPERS','WARDENS','COUGARS','HORNETS','MUSTANGS','STORM','BANDITS','PILOTS','MINERS','SPARKS','OWLS','PUMAS','HERONS','CRANES','GATORS','IBEX','WASPS','CROWS','MAMMOTHS','SABERS','PHANTOMS','WRANGLERS','MARAUDERS'];
/* v2.22: the league formats (LGF), lgCfg and the pure league engine (the seeded sim, standings, a week, the playoffs) live in lg-engine.js, which the build includes right before this file as LGE. This file keeps the glue: S, the screens, saving, the schedule BUILDERS (creation, Math.random) and the league's creation.   v1.63: two league formats. L.fmt picks the format (old saves have none = NFL); the details are in lg-engine.js. Team ids: id = conf*perConf + div*per + slot. */
const LGF=LGE.LGF;
const lgCfg=L=>L&&L.fmt==='STD'?(L.cfg||STD_CFG):LGE.cfg(L),LGC=()=>lgCfg(S.lg),lgN=LGE.n; /* v2.23: the adapter of a Standard league (fmt STD) has its own format record in std.js */
const lgGrp=(L,t)=>lgCfg(L).dv>1?L.div[t.div]:L.conf[t.conf];     /* "division" name shown for a team */
const LG=()=>S.lg;
/* a team's uniform = the selected helmet, jersey, pants and socks from its wardrobe (t.wd), or an old single uniform */
const lgUni=t=>{const w=t.wd;if(!w)return t.uni||null;const g=k=>w[k][Math.min(w.sel[k],w[k].length-1)];return{helmet:g('helmet'),jersey:g('jersey'),pants:g('pants'),socks:g('socks'),gloves:w.gloves,shoes:w.shoes,outline:'#0b0b12'}};
const lgGauss=()=>LGE.gauss(Math.random);     /* about N(0,1); v2.22: for league CREATION and the yearly rating drift (Math.random); the league SIM uses seeded streams from LGE */
function lgHex(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return'#'+[f(0),f(8),f(4)].map(v=>v.toString(16).padStart(2,'0')).join('')}
/* v2.52: RANDOM team colors are far apart: PRIMARY and SECONDARY at least 3:1 (cRat) AND delta E 25 or more in normal, deuteranopia and protanopia vision (jClose, ps.js). The first try is the old pair (same hue, lightness 52 and 26), so a hue that already passes gives the same colors as before. When it fails, up to 60 more pairs are tried from a small generator seeded by a hash of the hue ALONE (never Math.random or a league stream, so a seeded league draws exactly the same numbers as before and the same hue always gives the same colors); if none passes the primary gets white or near-black. Colors a person types or picks never come here. */
const lgColOk=(c,d)=>cRat(c,d)>=3&&jClose(c,d)>=25;
function lgCol(h){
 const a={c:lgHex(h,72,52),d:lgHex(h,72,26)};if(lgColOk(a.c,a.d))return a;
 let z=(Math.round(h*1000)^0x9e3779b9)>>>0;const r=()=>{z=(z+0x6D2B79F5)>>>0;let t=z;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const OF=[0,0,180,150,210,30,330];
 for(let i=0;i<60;i++){const c=lgHex(h,55+r()*35,38+r()*22),o=OF[Math.floor(r()*OF.length)],d=r()<.5?lgHex((h+o)%360,25+r()*60,10+r()*18):lgHex((h+o)%360,25+r()*60,78+r()*14);if(lgColOk(c,d))return{c,d}}
 const c=lgHex(h,72,52);for(const d of['#ffffff','#10141f'])if(lgColOk(c,d))return{c,d};return{c,d:'#ffffff'}}
function lgRollNames(n){const out=new Set();let g=0;while(out.size<n&&g++<8000){const s=pick(LG_CITY)+' '+pick(LG_MASC);if(s.length<=15)out.add(s)}return[...out]}
const lgRate=(base,sp)=>clamp(Math.round((base+lgGauss()*(sp||1))*10)/10,2,9.4);

/* a fresh league: random team names, colors and ratings, no schedule yet */
/* ----- v2.37 TEAM PERSONALITIES (spec: claude/pixel-pigskin-team-style-spec.md). A team may carry a style record `sty` (Simple league S.lg.teams[i].sty, Standard league S.std.teams[i].sty).
   ABSENT = the default = today's behavior; a record equal to the default is NEVER stored (like S.stx.drv), so old saves need no migration. Every record is checked with LGD.styleNormalize on every read
   (migrate() calls styFix: a save, a backup code, a cloud copy); a corrupt one is clamped or dropped. The player never sees a style (no screen shows it). Classic, exhibition and linked-league opponents have none. ----- */
const STY_CLS=[   /* the five example styles, then the three hash classes of today (pass +.06 / 0 / -.06, tend .7 / .5 / .3) */
 {pass:-.18,tend:.1,depth:-.2,aggr:.4,two:0,tempo:1.11,hurry:0,blitz:-.2},    /* GROUND AND POUND */
 {pass:.18,tend:.9,depth:.8,aggr:.5,two:.2,tempo:.87,hurry:.3,blitz:0},        /* AIR RAID */
 {pass:.08,tend:.77,depth:-.4,aggr:.45,two:0,tempo:1,hurry:.3,blitz:0},        /* WEST COAST */
 {pass:0,tend:.5,depth:.2,aggr:.6,two:.6,tempo:.95,hurry:.3,blitz:.4},         /* GAMBLER */
 {pass:-.06,tend:.3,depth:0,aggr:.45,two:0,tempo:1.05,hurry:0,blitz:1},        /* BLITZ HAPPY */
 {pass:.06,tend:.7},{pass:0,tend:.5},{pass:-.06,tend:.3}];                      /* pass-heavy, balanced, run-heavy (the hash classes) */
let STY_DEF=null;
/* a stored or loaded record -> a plain, normalized copy, or null when it is missing, not an object, or equal to the default */
function styNorm(rec){
 if(rec==null||typeof rec!=='object'||Array.isArray(rec))return null;
 let n;try{n=LGD.styleNormalize(rec)}catch(e){return null}
 if(!n)return null;
 if(STY_DEF===null)STY_DEF=JSON.stringify(LGD.styleNormalize(LGD.styleDefault()));
 return JSON.stringify(n)===STY_DEF?null:Object.assign({},n)}
/* the class of a team id: a hash of the id (NOT a draw from the league's random numbers, so seeded leagues stay as they were). The salt 'tm' gives the 8 teams of a Standard league one class each. */
const styClass=id=>dcHash('tm'+id)%8;
const styMake=id=>styNorm(STY_CLS[styClass(id)]);
/* a NEW league: one record per team (Simple: L.teams, Standard: the engine league's teams; the team id is its position) */
function styGive(T){if(Array.isArray(T))T.forEach((t,i)=>{const n=styMake(t&&t.id!=null&&typeof t.id==='number'?t.id:i);if(n)t.sty=n;else delete t.sty});return T}
/* a loaded save: every team's record is normalized or dropped (never throws) */
function styFix(d){
 if(!d||typeof d!=='object')return d;
 const T=d.std&&typeof d.std==='object'?d.std.teams:d.lg&&typeof d.lg==='object'?d.lg.teams:null;
 if(Array.isArray(T))for(const t of T){if(!t||typeof t!=='object')continue;
  if(t.wd)wdFix(t.wd);   /* v2.38: a bad jersey.sleeve or style mark is dropped, never a crash */
  if(!('sty' in t))continue;const n=styNorm(t.sty);if(n)t.sty=n;else delete t.sty}
 return d}
/* v2.38: the optional uniform keys. jersey.sleeve must be a #rrggbb color (else it is dropped = SAME AS JERSEY); the marks a (built from the team colors) and o (your own uniform) must be 1 */
function wdFix(w){if(!w||typeof w!=='object')return w;
 if('e' in w&&!(Array.isArray(w.e)&&w.e.every(n=>n==='gloves'||n==='shoes')))delete w.e;   /* v2.70: e = gloves / shoes you picked */
 for(const k of['helmet','jersey','pants','socks']){const L=w[k];if(!Array.isArray(L))continue;
  for(const x of L){if(!x||typeof x!=='object')continue;if('a' in x&&x.a!==1)delete x.a;if('o' in x&&x.o!==1)delete x.o;
   if('e' in x&&!(Array.isArray(x.e)&&x.e.length<=8&&x.e.every(n=>typeof n==='string'&&/^[a-z]{3,8}$/.test(n))))delete x.e;   /* v2.70: e = the fields you picked on a built style */
   if(k==='jersey'&&'sleeve' in x&&!(typeof x.sleeve==='string'&&/^#[0-9a-fA-F]{6}$/.test(x.sleeve)))delete x.sleeve}}
 return w}
/* the normalized record of league team `id` of the current league, or null (default, none, exhibition, classic, linked) */
function styTeam(id,hub){
 try{if(!S||(!hub&&G&&G.exh)||typeof id!=='number'||id<0||S.lnk)return null;
  const T=S.std&&S.std.teams?S.std.teams:S.lg&&S.lg.teams&&!S.lg.sbx?S.lg.teams:null;
  return T&&T[id]?styNorm(T[id].sty):null}catch(e){return null}}
const styOpp=()=>G&&G.psty?styNorm(G.psty):G&&G.opp&&typeof G.opp.id==='number'?styTeam(G.opp.id):null; /* v2.41: a personality picked for this game (G.psty) comes first */
const styMine=()=>S?styTeam(S.std?S.stm|0:S.lg&&typeof S.lg.me==='number'?S.lg.me:-1):null;
function lgMake(name,fmt){
 const c=lgCfg({fmt}),n=lgN(c),pc=c.dv*c.per,names=lgRollNames(n),hues=shuffle(Array.from({length:n},(_,i)=>(i*137.508)%360));
 return{name:name||'PIXEL LEAGUE',fmt:c.id,conf:((LG_REAL[c.id]||{}).conf||c.conf).slice(),div:c.div.slice(),me:0,
  teams:names.map((nm,i)=>({id:i,name:nm,conf:Math.floor(i/pc),div:Math.floor((i%pc)/c.per),off:lgRate(3.7,c.spread),def:lgRate(3.7,c.spread),col:lgCol(hues[i])}))}}
/* ----- v1.66: real-style team sets (invented mascots on real-sounding cities / towns, no real franchise names). Order = team id.
   NFL: Pixel conf NORTH, SOUTH, EAST, WEST, then Gridiron conf the same. College: 6 conferences of 10. Colors: [primary] for NFL, golden-angle hues for college. ---- */
/* v5.75 (#449) THE PRESETS PACK (packs/presets/current.json, checked by packs.js lgpCheck) replaces a set, or adds one (its button is its label). Only a league being made uses them: a saved league keeps its
   names, and a linked league carries them in its record. How big a league is, its weeks and playoffs are rules, not presets. */
const LG_REAL={
 NFL:{conf:['ARCADE CONF','GRIDIRON CONF'],div:['NORTH','SOUTH','EAST','WEST'],names:['BUFFALO FROST','CLEVELAND IRON','DETROIT FORGE','MILWAUKEE ALES','ATLANTA PEACHES','MIAMI TIDE','NASHVILLE KINGS','NOLA GATORS','BOSTON HARBORS','NEW YORK ACES','PHILLY FOUNDERS','PITTSBURGH MILL','SEATTLE ORCAS','PORTLAND ROSES','DENVER SUMMIT','SALT LAKE ELKS',
   'CHICAGO WINDS','MINNESOTA PINES','OMAHA STAMPEDE','ST LOUIS ARCH','HOUSTON GUSHERS','DALLAS OUTLAWS','AUSTIN BATS','PHOENIX HEAT','BALTIMORE CRABS','D.C. SENATORS','RALEIGH RIVERS','PROVIDENCE FOG','L.A. SUNSETS','SAN DIEGO WAVES','SAN JOSE CHIPS','SACRAMENTO GOLD'],
  cols:['#4fb3ff','#f2792c','#2f55d4','#e8c030','#ff6b5c','#20c5b5','#9a5cf0','#3dbb4f','#d63a3a','#7aa2ff','#1f9d55','#f5c518','#3ac27a','#e0457b','#ff7a1a','#c8963e',
   '#e0442b','#6a3fc8','#e8a020','#2a6fd6','#cf2a2a','#1f5fbf','#f08a24','#ff5a1f','#f2a31a','#b32a3a','#2aa3d6','#5a8f3a','#f07a3a','#1fb5c8','#1f8fa8','#e8b81c']},
 COL:{names:['CAPE COD GULLS','HUDSON HAWKS','NEW HAVEN OWLS','MONTAUK SEALS','BAY STATE BEARS','GRANITE KNIGHTS','NEWPORT SAILORS','JERSEY PINES','DOVER PATRIOTS','ALBANY ELMS',
   'LAKE ERIE PERCH','SUPERIOR WOLVES','HURON STURGEON','TOLEDO GLASS','AKRON TREADS','FLINT SPARKS','MADISON CURDS','DULUTH ORE','RACINE WAVES','KENOSHA KITES',
   'BOISE SPUDS','BOULDER PEAKS','CASPER WINDS','LARAMIE BISON','BOZEMAN ELK','PROVO SUMMITS','ASPEN GOATS','FT COLLINS FOX','MISSOULA GRIZZ','SANTA FE ADOBE',
   'PUGET ORCAS','TACOMA TIDES','SPOKANE FALLS','BEND CASCADES','MONTEREY OTTERS','FRESNO RAISINS','IRVINE ORANGES','MALIBU SURF','HILO VOLCANOS','EUREKA REDWOODS',
   'BAYOU BULLFROGS','MOBILE MARINERS','SAVANNAH MOSS','CHARLESTON RICE','MEMPHIS BLUES','TUPELO KINGS','BILOXI SHRIMP','MACON PEACHES','JACKSON JAYS','NAPLES HERONS',
   'TULSA TWISTERS','WICHITA WHEAT','FARGO FROST','SIOUX FALLS FOX','TOPEKA TORNADOS','DODGE BULLS','AMARILLO WINDS','BISMARCK BISON','LINCOLN HUSKS','ENID ENERGY']}};
/* v1.67: the user's own league, in the division order of their screenshot (EAST, WEST, NORTH, SOUTH); spellings kept as shown */
LG_REAL.SIFA={fmt:'NFL',league:'SIFA',conf:['SIFA E','SIFA W'],div:['EAST','WEST','NORTH','SOUTH'],names:[
 'PAC PANTHERS','GREENVILLE','WILDCATS','JDA','GEORGIA FORCE','TRIBE','GSIC','AUGUSTA EAGLE','PARROT','CARY','ASHEVILLE','FATH','COSTAL','BAKER','BRANDENTON','REAL LIFE',
 'EVANGEL','LIGHTHOUSE','FREEDOM','EZEKIEL','MIDSTATE HS','EAST CENTRAL','RIVER OAKS','BENS FORD','SOUTH HAVEN','TN HEAT','TN TIGERS','TRI CITYS','MISS STORM','LAKESIDE','SOUTH TAMPA','SOTHERN']};
/* [HOME/main, AWAY/secondary]. U = given by the user, V = verified from a school/league source */
LG_REAL.SIFA.cols=[
 ['#8b919e','#14285a'], /* U PAC PANTHERS */
 ['#16161c','#c0262d'], /* U GREENVILLE */
 ['#5b2a9a','#16161c'], /* U WILDCATS */
 ['#c0262d','#f4f4f8'], /* U JDA */
 ['#2a56c6','#16161c'], /* U GEORGIA FORCE */
 ['#14285a','#f4f4f8'], /* U TRIBE */
 ['#f4f4f8','#14285a'], /* U GSIC */
 ['#1f4fa8','#f0b323'], /* V AUGUSTA EAGLE */
 ['#2a56c6','#c0262d'], /* U PARROT */
 ['#14285a','#e6b84a'], /* U CARY */
 ['#1a5a3a','#8b919e'], /* U ASHEVILLE */
 ['#16161c','#c0262d'], /* U FATH */
 ['#16161c','#20c5d5'], /* U COSTAL */
 ['#f0c820','#16161c'], /* U BAKER */
 ['#14285a','#e8782a'], /* U BRANDENTON */
 ['#3a3d46','#c0262d'], /* U REAL LIFE */
 ['#14285a','#b8bcc8'], /* V EVANGEL */
 ['#5b2a9a','#16161c'], /* U LIGHTHOUSE */
 ['#14285a','#f4f4f8'], /* U FREEDOM */
 ['#e0b030','#7a1f2b'], /* U EZEKIEL */
 ['#2a56c6','#f4f4f8'], /* U MIDSTATE HS */
 ['#c0262d','#1f3f94'], /* V EAST CENTRAL */
 ['#b8bcc8','#16161c'], /* U RIVER OAKS */
 ['#2a56c6','#f0c820'], /* U BENS FORD */
 ['#c0262d','#14285a'], /* U SOUTH HAVEN */
 ['#c0262d','#16161c'], /* U TN HEAT */
 ['#3a3d46','#2a56c6'], /* U TN TIGERS */
 ['#14285a','#e6b84a'], /* U TRI CITYS */
 ['#7a1f2b','#16161c'], /* U MISS STORM */
 ['#14285a','#f4f4f8'], /* U LAKESIDE */
 ['#8b919e','#e8782a'], /* U SOUTH TAMPA */
 ['#14285a','#c8302e'] /* V SOTHERN */
];
const LG_BASE=Object.assign({},LG_REAL);
LGF.NFL.tag='PRO FORMAT';LGF.NFL.btn='PRO: 32 TEAMS';   /* v5.86 (#544 1): the screen says PRO; the shared engine file, the keys and the saves keep their NFL */
function lgpUse(o){const c=lgpCheck(o);if(!c.ok)return false;for(const k in LG_REAL)delete LG_REAL[k];Object.assign(LG_REAL,LG_BASE,c.sets);return true}
pkReg('presets',lgpUse);
const lgDark=h=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.5).toString(16).padStart(2,'0')).join('');
function lgThemed(L,key,saved){
 const id=lgCfg(L).sid||lgCfg(L).id,r=LG_REAL[key||id];   /* v2.42: a Standard NFL or college shape uses the NFL / COL sets */if(!r||(r.fmt&&r.fmt!==id)||r.names.length!==L.teams.length)return false;
 if(r.conf&&(key||!saved)){L.conf=r.conf.slice();if(r.div)L.div=r.div.slice()}   /* v5.75: a saved league keeps its conference names with REAL-STYLE */
 if(r.league&&(!L.name||L.name==='PIXEL LEAGUE'))L.name=r.league;
 L.teams.forEach((t,i)=>{t.name=r.names[i];
  const k=r.cols&&r.cols[i];t.col=k?(Array.isArray(k)?{c:k[0],d:k[1]}:{c:k,d:lgDark(k)}):lgCol((i*137.508)%360);t.two=Array.isArray(k);t.uni=null;t.wd=null});
 return true}

function lgNew(L,me,sbx){
 L.me=me;L.ho=1;L.res=[];L.rec=lgBlank(L);L.sched=lgSchedule(L);L.scores=null;L.po=null;L.seed={};L.champ=null;L.hist=[];
 const p0=S;S={name:L.teams[me].name,ci:0,season:1,week:0,w:0,l:0,t:0,credits:3,r:{qb:4,wr:4,rb:4,ol:4,def:4,k:4},names:nmRoster(),phase:'reg',round:0,over:null,champs:0,qLen:qkFirstQ(),last:'',lg:L,stx:{drv:1}};if(sbx){const s=S;S=p0;return s} /* v1.92: the exhibition picker wants a throwaway league save: never saved, the current league stays loaded */
 save()}
const lgBlank=L=>Array.from({length:lgN(lgCfg(L))},()=>({w:0,l:0,t:0,pf:0,pa:0,cw:0,cl:0}));

/* ----- the schedule: 17 rounds, in each of them all 32 teams play ----- */
function lgMatchSame(base,used){
 const ids=shuffle(Array.from({length:16},(_,i)=>base+i)),out=[];
 const go=rest=>{if(!rest.length)return true;const a=rest[0];for(const b of shuffle(rest.slice(1))){const k=a<b?a*32+b:b*32+a;if(used.has(k))continue;out.push([a,b]);if(go(rest.filter(x=>x!==a&&x!==b)))return true;out.pop()}return false};
 return go(ids)?out:null}
function lgMatchCross(used){
 const A=shuffle(Array.from({length:16},(_,i)=>i)),B=shuffle(Array.from({length:16},(_,i)=>16+i)),out=[],taken=new Set();
 const go=i=>{if(i===16)return true;const a=A[i];for(const b of shuffle(B.slice())){if(taken.has(b)||used.has(a*32+b))continue;taken.add(b);out.push([a,b]);if(go(i+1))return true;out.pop();taken.delete(b)}return false};
 return go(0)?out:null}
function lgTrySched(){
 const used=new Set(),rounds=[],key=(a,b)=>a<b?a*32+b:b*32+a;
 for(const m of[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]])for(let rep=0;rep<2;rep++){
  const r=[];for(let d=0;d<8;d++)for(const[a,b]of m)r.push([d*4+a,d*4+b]);rounds.push(r)}
 for(const r of rounds)for(const[a,b]of r)used.add(key(a,b));
 for(let k=0;k<6;k++){const r=[];for(let c=0;c<2;c++){const m=lgMatchSame(c*16,used);if(!m)return null;r.push(...m)}for(const[a,b]of r)used.add(key(a,b));rounds.push(r)}
 for(let k=0;k<5;k++){const m=lgMatchCross(used);if(!m)return null;for(const[a,b]of m)used.add(key(a,b));rounds.push(m)}
 return shuffle(rounds)}
/* v1.63 college schedule: 9 rounds of conference round-robin (circle method inside each conference of 10) + 3 rounds of
   non-conference games (the 6 conferences are paired off 3 different ways, teams matched at random inside each pairing) */
function lgSchedCol(c){
 const pc=c.per,rounds=[],cl=[];
 for(let k=0;k<c.nc;k++)cl.push(shuffle(Array.from({length:pc},(_,i)=>k*pc+i)));
 for(let r=0;r<pc-1;r++){const rd=[];
  for(let k=0;k<c.nc;k++){const a=cl[k];for(let i=0;i<pc/2;i++)rd.push([a[i],a[pc-1-i]]);cl[k]=[a[0],a[pc-1],...a.slice(1,pc-1)]}
  rounds.push(rd)}
 const co=shuffle(Array.from({length:c.nc},(_,i)=>i)),cr=[];
 for(let r=0;r<c.nc-1;r++){const rd=[];for(let i=0;i<c.nc/2;i++){const a=co[i],b=co[c.nc-1-i];rd.push([a,b])}cr.push(rd);co.splice(1,0,co.pop())}
 for(const rd of shuffle(cr).slice(0,c.games-(pc-1))){const g=[];
  for(const[a,b]of rd){const A=shuffle(Array.from({length:pc},(_,i)=>a*pc+i)),B=shuffle(Array.from({length:pc},(_,i)=>b*pc+i));for(let i=0;i<pc;i++)g.push([A[i],B[i]])}
  rounds.push(g)}
 return shuffle(rounds)}
/* v1.56: in every pair of a round the first team is the home team. Each team gets 8 or 9 home games and division rivals play once at each park. */
function lgOrient(s,c){c=c||LGF.NFL;const hc=new Array(lgN(c)).fill(0),seen={},hi=Math.ceil(c.games/2),lo=Math.floor(c.games/2);
 for(const rd of s)for(const g of rd){let[a,b]=g;const k=Math.min(a,b)+'-'+Math.max(a,b);let h;
  if(seen[k]!=null)h=seen[k]===a?b:a;else h=hc[a]!==hc[b]?(hc[a]<hc[b]?a:b):(Math.random()<.5?a:b);
  seen[k]=h;hc[h]++;g[0]=h;g[1]=h===a?b:a}
 /* balance: flip single (non-division) games from a team with too many home games to an opponent with fewer */
 const cnt={};for(const rd of s)for(const[a,b]of rd){const k=Math.min(a,b)+'-'+Math.max(a,b);cnt[k]=(cnt[k]||0)+1}
 for(let it=0;it<2000;it++){let moved=false;
  for(const rd of s)for(const g of rd){const k=Math.min(g[0],g[1])+'-'+Math.max(g[0],g[1]);if(cnt[k]>1)continue;
   if(hc[g[0]]-hc[g[1]]>=2||(hc[g[0]]>=hi&&hc[g[1]]<lo&&hc[g[0]]>hc[g[1]])){hc[g[0]]--;hc[g[1]]++;g.reverse();moved=true}}
  if(!moved)break}
 return s}
const lgHomeWk=w=>{const L=LG();return L.sched[w].some(g=>g[0]===L.me)};
function lgSchedule(L){const c=lgCfg(L),s=c.id==='COL'?lgSchedCol(c):lgSchedule0();return lgOrient(s,c)}
function lgSchedule0(){for(let i=0;i<80;i++){const r=lgTrySched();if(r)return r}
 /* fallback that cannot fail: plain rotation (should never be needed) */
 return Array.from({length:17},(_,r)=>Array.from({length:16},(_,i)=>[i,16+((i+r)%16)]))}
function lgOpp(w,id){for(const[a,b]of LG().sched[w]){if(a===id)return b;if(b===id)return a}return -1}
const lgKind=(a,b)=>{const L=LG(),t=L.teams,c=lgCfg(L);return t[a].conf!==t[b].conf?(c.nc>2?'NON-CONFERENCE':'INTERCONFERENCE'):c.dv>1&&t[a].div===t[b].div?'DIVISION RIVAL':(c.nc||1)<2?(c.dv>1?'OTHER DIVISION':''):'CONFERENCE'};   /* v3.46: one conference: "other division", never "conference" */

/* ----- ratings, games and standings ----- */
function lgRt(id){const L=LG(),R=S.r;if(id!==L.me)return L.teams[id];const o=RO(),q=(o.qb.arm+o.qb.acc)/2,rc=[...o.wr,o.te].reduce((a,x)=>a+x.spd+x.cat,0)/8;return{off:(q+rc+R.rb+R.ol)/4,def:R.def}}
/* v2.22: one game of the league sim = lgGameKey (which game of which week) + the engine's seeded stream. lgRecGame, lgOrder, lgDivIds, lgPct, lgCP are thin wrappers on the engine for the open league. */
const lgRecGame=(a,b,pa,pb)=>LGE.recGame(LG(),a,b,pa,pb);
const lgPct=LGE.pct,lgCP=LGE.cp;
const lgOrder=(ids,ov)=>S.std?stdOrder(ids):LGE.order(LG(),ids,ov);
const lgDivIds=(c,d,cf)=>LGE.divIds(cf||LGC(),c,d);
function lgSync(){const r=LG().rec[LG().me];S.w=r.w;S.l=r.l;S.t=r.t}
function lgRank(id){const t=LG().teams[id],o=lgOrder(lgDivIds(t.conf,t.div)).indexOf(id)+1;return o+['TH','ST','ND','RD','TH'][o>3?0:o]}
/* record my game, simulate the other 15 of the week, move on */
function lgFinishWeek(w,mp,op,src){
 if(S.std)return stdFinishWeek(w,mp,op,src);   /* v2.23: Standard league */
 const L=LG(),opp=lgOpp(w,L.me);
 const games=LGE.playWeek(L,w,S.season,lgRt,[[L.me,opp,mp,op]]); /* v2.22: my result as a list of one; every other game from its own seeded stream */
 (L.res=L.res||[])[w]=(mp>op?'W ':mp<op?'L ':'T ')+mp+'-'+op;
 L.scores={w:w+1,games};S.week=w+1;lgSync()}

/* ----- playoffs: 7 seeds per conference, seed 1 gets a bye ----- */
const lgSeedPO=()=>LGE.seedPO(LG());
const lgPoGames=()=>S.std?stdPoPairs(S.std):LGE.poGames(LG());
const lgHum=win=>[{id:LG().me,win:!!win}];   /* the one human of this game, as the engine's list */
/* play one whole round; myWin decides my game if I am in it */
const lgPoRound=(myWin,mp,op,src)=>S.std?stdPoRound({mp,op,src}):LGE.poRound(LG(),S.season,lgRt,lgHum(myWin));
const lgSimRestPo=()=>S.std?stdSimRestPo():LGE.simRestPo(LG(),S.season,lgRt,lgHum(false));
function lgEndRegular(){
 if(S.std)return stdEndRegular();
 const L=LG();lgSeedPO();
 if(!L.po.seeds.some(s=>s.includes(L.me))){lgSimRestPo();S.over='missed';return}
 S.phase='playoff';
 if(L.po.alive.some(x=>{const k=x.indexOf(L.me);return k>=0&&k<lgCfg(L).byes}))lgPoRound(false);          /* a bye seed: the rest of round 1 is simulated */
 S.round=L.po.round}

/* ----- hooks used by the game ----- */
function lgNextOpp(){
 const L=LG();let id;
 if(S.phase==='reg')id=lgOpp(S.week,L.me);
 else{const g=lgPoGames().find(g=>g.includes(L.me));id=g[0]===L.me?g[1]:g[0]}
 const t=L.teams[id];let home;
 if(S.phase==='reg')home=lgHomeWk(S.week);else{const g=lgPoGames().find(g=>g.includes(L.me));home=L.po.round>=lgCfg(L).homeRds?null:g[0]===L.me}
 return{name:t.name,off:t.off,def:t.def,col:t.col,uni:lgUni(t),id,home}}
const lgLabel=()=>S.phase==='reg'?'WEEK '+(S.week+1)+' OF '+LGC().games:S.std&&stdConsGi()===1?'CONSOLATION':LGC().rnd[LG().po.round];
/* v2.35: a TIED playoff game of a LOCAL league. The league engine never lets one of its own playoff games end level: lgSim adds 3 points for one side, drawn by the game's own seeded stream
   (`if(noTie&&pa===pb){if(rng()<.5)pa+=3;else pb+=3}`, the first team of the pair when the draw is under .5). lg-std refuses a tied human playoff result, and the old league counted it as a loss, so a hand-played tie is settled with that same
   rule and that same stream: the stream of this game (week key 100 + round, pair index), the coin being the 7th draw (the two score rolls take six). Pure: the same answer every time it is asked. Returns {me:true when the 3 points are mine}, or null when this is not a tied local playoff game. */
function lgPoTie(mp,op){
 if(!S||!S.lg||S.lnk||mp!==op)return null;
 if(S.phase!=='playoff'&&!(S.phase==='reg'&&S.std&&S.std.shape&&S.std.shape.noTie))return null;   /* v2.42: a league shape with no ties settles a tied regular-season game the same way */
 let ls,season,wk,pairs,me;
 if(S.std&&S.phase==='reg'){const L=S.std;ls=L.rs;season=L.ssn;wk=S.week;pairs=L.sch[S.week];me=S.stm}
 else if(S.std){const L=S.std,n=STD.nextGames(L);if(n.kind!=='po')return null;ls=L.rs;season=L.ssn;wk=100+n.round;pairs=n.pairs;me=S.stm}
 else{const L=LG();ls=LGE.leagueSeed(L);season=S.season;wk=100+L.po.round;pairs=lgPoGames();me=L.me}
 const gi=pairs.findIndex(g=>g[0]===me||g[1]===me);if(gi<0)return null;
 return{me:lgPoCoin(ls,season,wk,gi,pairs[gi][0]===me),reg:S.phase==='reg'}}
/* v2.37: the engine's seeded coin of a tied playoff game (one function for the hand-played game and the linked sender): true = MY side gets the 3 points; `first` = my team is the first of its pair */
function lgPoCoin(ls,season,wk,gi,first){const rng=LGE.mulberry32(LGE.seedFor(ls,season,wk,gi));for(let i=0;i<6;i++)rng();return(rng()<.5)===!!first}
function lgAfterGame(win,tie,cr,mp,op,src){
 if(S.lnk)return lnAfterGame(win,tie,cr,mp,op,src);   /* v2.33: a linked league queues the result and waits for the commissioner */
 const L=LG(),awp=awPre();   /* v3.47: the rivalry and milestone facts of this game, before the result changes the week */
 {const pt=lgPoTie(mp,op);if(pt){win=pt.me;tie=false;if(pt.me)mp+=3;else op+=3}}   /* v2.35: a tied playoff game gets the engine's winner (+3 for one side) */
 if(S.phase==='reg'){lgFinishWeek(S.week,mp,op,src);if(S.week>=LGC().games)lgEndRegular()}
 else{
  const cons=S.std&&stdConsGi()===1;   /* v2.83: this game is the CONSOLATION of a 4-team playoff: it never makes a champion */
  const final=L.po.round===LGC().rnd.length-1;lgPoRound(win,mp,op,src);   /* v2.23: the last round is the format's own (3 for NFL and college, 1 for Standard) */
  if(cons){S.over='elim';lgSimRestPo()}
  else if(win){if(final){S.over='champ';S.champs++;cr+=CR_EARN.title}else S.round=LG().po.round}
  else if(S.std&&stdConsGi()===1)S.round=LG().po.round;   /* v2.83: lost the semifinal: the consolation game is next */
  else{S.over='elim';lgSimRestPo()}}
 cr+=awPost(awp,win,tie,mp,op,src);
 try{usgEdit(o=>usgInc(o.lg,src==='sim'?'sim':'pl'))}catch(e){quiet('lg:lgAfterGame',e)}   /* v3.50 usage */   /* v3.47: milestones, the series, a rivalry win +2 */
 S.credits+=cr;save();return cr}
/* v2.22: SIM GAME of my own game: the same seeded stream and the same pair order (first team = the pair's first team) as any other device would use for this game, so the result is the same everywhere. Returns [my score, their score]. */
function lgSimMy(po){
 if(S.std)return stdSimMy(po);
 const L=LG(),reg=S.phase==='reg',pairs=reg?L.sched[S.week]:lgPoGames(),gi=pairs.findIndex(g=>g[0]===L.me||g[1]===L.me),g=pairs[gi];
 const hfa=reg?true:(L.po.round<lgCfg(L).homeRds?true:null);          /* the pair's first team is the home team (playoff: the higher seed, until the neutral rounds) */
 const[pa,pb]=LGE.game(L,LGE.leagueSeed(L),S.season,reg?S.week:100+L.po.round,gi,lgRt,g[0],g[1],po,hfa);
 return g[0]===L.me?[pa,pb]:[pb,pa]}
function lgSimMine(){
 if(S.lnk)return lnSimGo();
 const L=LG(),po=S.phase==='playoff',o=lgNextOpp(),lbl=lgLabel();
 const[mp,op]=lgSimMy(po),win=mp>op,tie=mp===op&&!po;
 let cr=crGame(win,tie,po,'sim').cr;   /* v3.72: the credits table */
 cr=lgAfterGame(win,tie,cr,mp,op,'sim');
 S.last=(win?'W ':tie?'T ':'L ')+mp+'-'+op+(o.home===false?' AT ':' VS ')+o.name+' (SIM)';save();
 foSimShow(o,win,tie,mp,op,cr,lbl)}   /* v2.53: the SIM GAME result screen is in fo.js */
function lgNewSeason(){
 if(S.lnk)return;   /* v2.33: the commissioner starts the next season */
 if(S.std)return stdNewSeason();
 bxFold(S);   /* v2.86: no player records here: the old box scores just go */
 const L=LG();S.season++;
 for(const t of L.teams){const m=3.7+.25*(S.season-1);t.off=clamp(Math.round((t.off*.8+m*.2+lgGauss()*.5)*10)/10,2,9.4);t.def=clamp(Math.round((t.def*.8+m*.2+lgGauss()*.5)*10)/10,2,9.4)}
 L.ho=1;L.res=[];L.rec=lgBlank(L);L.sched=lgSchedule(L);L.scores=null;L.po=null;L.seed={};L.champ=null;
 S.week=0;S.w=S.l=S.t=0;S.phase='reg';S.round=0;S.over=null;S.credits+=CR_EARN.season;S.last='';save();renderHub()}
/* v3.37: the playoffs are not part of the season record; the last playoff game of mine is told on its own line ("Playoffs: lost wild card 9-14") */
function lgPoLine(L,cf){try{const R=L.poRes;if(!R||!R.length)return'';let last=null;for(const q of R)for(const g of q.games)if(g[0]===L.me||g[1]===L.me)last={r:q.r,g};if(!last)return'';
 const g=last.g,mine=g[0]===L.me?g[2]:g[3],th=g[0]===L.me?g[3]:g[2],lbl=String((cf.rnd&&cf.rnd[last.r])||'').toLowerCase();
 return`<p class="sm">Playoffs: ${mine>th&&L.champ===L.me?'won the title':(mine>th?'won':mine<th?'lost':'tied')+(lbl?' '+hmEsc(lbl):'')} ${mine}-${th}</p>`}catch(e){return''}}
function lgSeasonEnd(){
 try{if(S.usgSe!==S.season){S.usgSe=S.season;usgEdit(o=>usgInc(o.lg,'se'))}}catch(e){quiet('lg:lgSeasonEnd',e)}   /* v3.50 usage: seasons finished, once each */
 const L=LG(),cf=lgCfg(L),ch=L.teams[L.champ],r=L.rec[L.me];
 const m={champ:[cf.champ,'You won the title! Season '+S.season+' goes in the books.'],
  elim:['ELIMINATED','Your playoff run ends here. The champion: '+ch.name+'.'],
  missed:['MISSED THE PLAYOFFS',cf.miss+' THE CHAMPION: '+ch.name+'.']}[S.over];
 $('season').innerHTML=`<h1 style="font-size:1.8em">${m[0]}</h1><p>${sc(`${m[1]}`)}</p><p>${sc(`${S.name} ${poRecOn()?hbRecP(L,L.me,r):r.w+'-'+r.l+(r.t?'-'+r.t:'')} · TITLES ${S.champs} · CREDITS ${S.credits}`)}</p>
${lgPoLine(L,cf)}${awSeasonHtml()}
 <div class="row">${awOn()?'<button class="btn alt" data-aws="season">SHARE</button>':''}<button class="btn alt" id="bSeaSt">STANDINGS</button>${S.std&&L.poRes&&L.poRes.length?'<button class="btn alt" id="bSeaPo">PLAYOFFS</button>':''}<button class="btn" id="bNext">NEXT SEASON</button></div>`;   /* v3.00: PLAYOFFS opens the standings screen on the playoffs, every result and the champion */
 $('bNext').onclick=newSeason;$('bSeaSt').onclick=()=>lgOpenStand(true);{const h=document.createElement('button');h.className='btn xs alt seh';h.id='bSeaHome';h.textContent='HOME';h.onclick=()=>{try{save()}catch(e){quiet('lg:onclick',e)}openHome()};$('season').appendChild(h)}   /* v3.56: a way out without starting the next season */const bp=$('bSeaPo');if(bp)bp.onclick=()=>{lgOpenStand(true);ST.tab='po';lgStand()};rcpSeason();show('season')}   /* v3.89: SEASON RECAP (ai.js) */

/* ----- the league hub ----- */
function lgHub(){$('hub').innerHTML=hbHub();show('hub');hbPosPaint();bkNag()} /* v1.91: the layout lives in hb.js */

/* v2.03 UI step 3: LEAGUE. Sub-tabs STANDINGS / SCHEDULE / PLAYOFFS / SCORES live in the shell's #sub strip (sh.js); standings opened from SEASON END (UI.stS, no shell) draw the same strip inline next to a BACK button. Tables sit in a container (.sdc) and show more columns as it gets wider (CSS container queries in head.html), so nothing is tied to a device. There is no streak or team-code data, so no STK and no 3-letter names. */
const ST={tab:'st',cf:0,key:false};
/* v2.67: the PLAYOFFS tab as a BRACKET (the TABLE | BRACKET choice is ST.pv, kept on the device). Built from the stored playoff results (S.std.res, week = games + round) and the next round's pairs; byes and winners are marked. Standard and 8-team leagues; an old classic league has no stored games, so it keeps the table. */
const ST_PV_KEY='pixelPigskin.pv';
const lgPv=()=>{try{if(ST.pv==null)ST.pv=lsGet(ST_PV_KEY)==='b'?'b':'t'}catch(e){ST.pv='t'}return ST.pv==='b'?'b':'t'};
const lgPvSet=v=>{ST.pv=v==='b'?'b':'t';try{lsSet(ST_PV_KEY,ST.pv)}catch(e){/*fine: storage*/}};
/* v3.57: a clean 3-4 letter team code for narrow brackets (unique in the league; no "...") */
function lgAbbr(T,id){const k=T.__ab||(Object.defineProperty(T,'__ab',{value:new Map(),enumerable:false}),T.__ab);if(k.has(id))return k.get(id);
 const w=n=>String(n||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').split(/\s+/).filter(Boolean),opts=n=>{const x=w(n),a=x[0]||'TM',l=x[x.length-1]||a;return[a.slice(0,3),a.slice(0,2)+l[0],a.slice(0,4),(x.map(y=>y[0]).join('')).slice(0,4),a.slice(0,3)+l[0]]};
 const used=new Map();T.forEach((t,i)=>{if(!t)return;const o=opts(t.name);let c=o.find(v=>v.length>=3&&!used.has(v))||(o[0]+i).slice(0,4);used.set(c,i);k.set(i,c)});return k.get(id)}
function lgBracket(L,cf){
 try{
  const SL=S&&S.std,P=L.po||L.pv;if(!SL||!SL.res||!P||!SL.sch)return'';
  const T=L.teams,me=L.me,nG=SL.sch.length,SH=SL.shape||null,rc=SH?(LGSTD.confRounds(SH)||0):0,total=SH?stdRoundsOf(SH):2;
  let nx=null;try{const n=L.po?STD.nextGames(SL):P.nx;if(n&&n.kind==='po')nx=n}catch(e){quiet('lg:lgBracket',e)}   /* v2.69: before the playoffs open, the first-round games come from the current picture (L.pv) */
  const p2=n=>{let p=1;while(p<n)p*=2;return p},lg2=n=>{let k=0;while((1<<k)<n)k++;return k};
  const gamesOf=r=>SL.res.filter(x=>x.wk===nG+r).map(x=>({a:x.h,b:x.a,pa:x.sc[0],pb:x.sc[1]}));
  const pendOf=r=>nx&&nx.round===r?(nx.pairs||[]).map(p=>({a:p[0],b:p[1]})):[];
  const sw=id=>`<i class="sw" style="background:${T[id].col.c}"></i>`;
  const row=(id,sd,txt,win)=>`<div class="bdt${win?' w':''}${id===me?' me':''}"><span class="bdq">${sd&&sd.indexOf(id)>=0?sd.indexOf(id)+1:''}</span>${sw(id)}<span class="bdnm">${hmEsc(T[id].name)}</span><span class="bdab" aria-hidden="true">${hmEsc(lgAbbr(T,id))}</span><span class="bdsc">${txt==null?'':txt}</span></div>`;
  const rname=r=>cf.rnd[r]||'ROUND '+(r+1);
  /* a SLOT is one cell of a round column: a game, a bye or a game still to be decided; teams = who is in it; win = who went on (a played game) */
  const slotOf=(g,sd)=>{const pl=g.pa!=null;return{k:'g',teams:[g.a,g.b],win:pl?(g.pa>g.pb?g.a:g.b):null,
   html:`<div class="bdm">${row(g.a,sd,pl?g.pa:null,pl&&g.pa>g.pb)}${row(g.b,sd,pl?g.pb:null,pl&&g.pb>g.pa)}</div>`}};
  const tbdSlot=()=>({k:'t',teams:[],win:null,html:`<div class="bdm tbd"><div class="bdt"><span class="bdnm">TO BE DECIDED</span></div></div>`});
  const classic=N=>{let o=[1];while(o.length<N){const m=o.length*2;o=o.flatMap(x=>[x,m+1-x])}return o};   /* seed order of a bracket: 1 with 4, 2 with 3 ... */
  const colHtml=(name,slots,first,last)=>`<div class="bdc${first?' first':''}${last?' last':''}"><div class="bdh">${sc(hmEsc(name))}</div><div class="bdcs">${slots.map((s,i)=>`<div class="bdp${last?'':i%2?' dn':' up'}${s.adv?' adv':''}">${s.html}</div>`).join('')}</div></div>`;
  const bracket=(sd,r0,title)=>{const n=sd.length;if(n<2)return'';const Pn=p2(n),by=Pn-n,nr=lg2(Pn),cols=[];
   for(let k=0;k<nr;k++){const r=r0+k,cnt=Pn>>(k+1);
    let gs=gamesOf(r).filter(g=>sd.includes(g.a)&&sd.includes(g.b));if(!gs.length)gs=pendOf(r).filter(g=>sd.includes(g.a)&&sd.includes(g.b));
    const sl=[];if(k===0)sd.slice(0,by).forEach((id,i)=>sl.push({k:'b',teams:[id],win:id,rk:i+1,html:`<div class="bdm bye">${row(id,sd,'BYE',false)}</div>`}));
    gs.forEach(g=>{const o=slotOf(g,sd);o.rk=Math.min(...o.teams.map(id=>sd.indexOf(id)+1));sl.push(o)});
    while(sl.length<cnt)sl.push(tbdSlot());cols.push(sl.slice(0,cnt))}
   /* order each column from the last one back, so the two slots that feed a game sit next to each other (a game then sits exactly between them); slots whose game is not known yet keep the classic seed order */
   const ord=new Array(nr);ord[nr-1]=cols[nr-1];
   for(let k=nr-2;k>=0;k--){const nxt=ord[k+1],cur=cols[k],place=new Array(cur.length).fill(null),left=[];
    for(const s of cur){let done=false;
     if(s.teams.length)for(let j=0;j<nxt.length&&!done;j++){const q=nxt[j];const hit=q.teams.length?s.teams.find(id=>q.teams.includes(id)):null;
      if(hit!=null){const pos=2*j+q.teams.indexOf(hit);if(pos<place.length&&!place[pos]){place[pos]=s;done=true}}}
     if(!done)left.push(s)}
    if(k===0){const co=classic(cur.length);left.sort((a,b)=>co.indexOf(a.rk||99)-co.indexOf(b.rk||99))}
    for(let i=0;i<place.length;i++)if(!place[i])place[i]=left.shift();ord[k]=place}
   for(let k=0;k<nr-1;k++)for(const s of ord[k])s.adv=s.win!=null&&ord[k+1].some(q=>q.teams.includes(s.win));   /* the line of a team that went on is yellow */
   return`<section class="sdt${sd.includes(me)?' hot':''}"><h3>${hmEsc(title)}</h3><div class="bdw"><div class="bdb">${ord.map((sl,k)=>colHtml(rname(r0+k),sl,k===0,k===nr-1)).join('')}</div></div></section>`};
  let h='';const natN=SH?SH.po/SH.br:(P.seeds&&P.seeds[0]?P.seeds[0].length:4),natNr=lg2(p2(natN)),endR=SH?rc+natNr:natNr;
  if(P.stage&&P.cs)h+=P.cs.map((sd,c)=>bracket(sd,0,(L.conf[c]||'')+' PLAYOFF')).join('');
  if(P.stage){if(P.stage==='nat')h+=bracket(P.seeds[0],rc,'NATIONAL PLAYOFF');else h+=`<p class="stp">${sc(`THE NATIONAL FIELD IS SET AFTER THE CONFERENCE ROUNDS.`)}</p>`}
  else h+=(P.seeds||[]).map((sd,c)=>bracket(sd,0,cf.id==='COL'?'12 TEAM PLAYOFF':cf.one?sd.length+' TEAM PLAYOFF':L.conf[c])).join('');
  if(total>endR){const cols=[];for(let r=endR;r<total;r++){let gs=gamesOf(r);if(!gs.length)gs=pendOf(r);cols.push(colHtml(rname(r),[gs.length?slotOf(gs[0],null):tbdSlot()],r===endR,true))}
   h+=`<section class="sdt"><h3>${sc('CHAMPIONSHIP')}</h3><div class="bdw"><div class="bdb">${cols.join('')}</div></div></section>`}
  /* v3.00: the CONSOLATION game of a 4-team playoff is the second game of the last round (the final is the first); it was never drawn */
  if(SH&&SH.co){const lr=total-1,cg=gamesOf(lr);const g2=cg.length>1?cg[1]:(pendOf(lr)[1]||null);
   if(g2)h+=`<section class="sdt"><h3>${sc('CONSOLATION')}</h3><div class="bdw"><div class="bdb">${colHtml('3RD PLACE',[slotOf(g2,null)],true,true)}</div></div></section>`}
  return h
 }catch(e){return''}}

/* v2.67: the poll is called TOP 25 in COLLEGE and RANKING in a custom league; the rank number goes beside the team name on NEXT GAME, standings, scores and the scoreboard */
const lgRkName=()=>S&&S.std&&S.std.shape&&S.std.shape.k==='COLLEGE'?'TOP 25':'RANKING';
function lgRk(id){try{const L=S&&S.lg;if(!L||S.sbx||!L.t25||!L.t25.r)return 0;const i=L.t25.r.indexOf(id);return i<0?0:i+1}catch(e){return 0}}
const lgRkT=id=>{const r=lgRk(id);return r?'#'+r+' ':''};
const lgSubs=()=>[['st','STANDINGS'],['sc','SCHEDULE'],['po','PLAYOFFS']];   /* v4.75 (#157): ONE row of tabs; the ranking is a view inside STANDINGS, SCORES inside SCHEDULE, TABLE / BRACKET inside PLAYOFFS */
const lgSubsAll=()=>{const L=LG();return[['st','STANDINGS'],...(L&&L.t25&&L.t25.r.length?[['t25',lgRkName()]]:[]),['sc','SCHEDULE'],['po','PLAYOFFS'],...(L&&L.scores?[['gm','SCORES']]:[])]};
const lgTabTop=k=>k==='t25'?'st':k==='gm'?'sc':k;   /* v2.64: TOP 25 for leagues with no ties */
function lgOpenStand(fromSeason){UI.stS=fromSeason===true;const L=LG();ST.tab='st';ST.cf=L.teams[L.me].conf;lgStand();show('stand')} /* v2.01: fromSeason = opened from SEASON END: no nav shell, keeps its BACK. v2.03: always opens on STANDINGS, in my conference */
function lgTab(k){ST.tab=k;lgStand();shDraw()}
/* v1.67: standings look (blue screen, outlined division boxes with W L T, bottom button bar, yellow for my team) */
const lgR=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const lgStar=c=>`<svg viewBox="0 0 7 7" shape-rendering="crispEdges" fill="${c}">${lgR(3,0,1,2)+lgR(0,2,7,1)+lgR(1,3,5,1)+lgR(2,4,3,1)+lgR(1,5,2,1)+lgR(4,5,2,1)+lgR(1,6,1,1)+lgR(5,6,1,1)}</svg>`;
const lgHouse=`<svg viewBox="0 0 9 8" shape-rendering="crispEdges" fill="#fff">${lgR(4,0,1,1)+lgR(3,1,3,1)+lgR(2,2,5,1)+lgR(1,3,7,1)+lgR(0,4,9,1)+lgR(1,5,7,1)+lgR(1,6,2,2)+lgR(6,6,2,2)}</svg>`;
const LG_KIND={'DIVISION RIVAL':'DIV','OTHER DIVISION':'OTH','CONFERENCE':'CONF','INTERCONFERENCE':'INT','NON-CONFERENCE':'NON'};
const LG_KEYS={st:[['W-L-T','WINS - LOSSES - TIES'],['DIF','POINTS FOR MINUS POINTS AGAINST'],['PF','POINTS FOR'],['PA','POINTS AGAINST'],['CONF','RECORD AGAINST YOUR OWN CONFERENCE'],['STAR','YOUR TEAM'],['MORE','Columns show up as the screen gets wider']],
 sc:[['WK','WEEK OF THE SEASON'],['VS / AT','VS = HOME GAME, AT = AWAY GAME'],['DIV','DIVISION RIVAL'],['CONF','SAME CONFERENCE'],['INT','OTHER CONFERENCE (INTERCONFERENCE)'],['NON','NON-CONFERENCE'],['W / L','YOUR RESULT, YOUR SCORE FIRST'],['NEXT','THE GAME YOU PLAY NEXT']],
 t25:[['UP / DOWN','Places gained or lost since last week'],['NEW','WAS NOT IN LAST WEEK\'S RANKING'],['STAR','YOUR TEAM']],
 po:[['IN','STILL ALIVE'],['OUT','ELIMINATED, OR MISSED THE PLAYOFFS'],['STAR','YOUR TEAM']],
 gm:[['STAR','YOUR TEAM'],['SCORE','FIRST TEAM LEFT, SECOND TEAM RIGHT']]};
const lgPvSeg=()=>`<div class="seg pvs" role="group" aria-label="VIEW"><button type="button" class="sb${lgPv()==='t'?' on':''}" data-st="pvt" aria-pressed="${lgPv()==='t'}">TABLE</button><button type="button" class="sb${lgPv()==='b'?' on':''}" data-st="pvb" aria-pressed="${lgPv()==='b'}">BRACKET</button></div>`;
function lgStand(){
 let brk='';const L=LG(),cf=lgCfg(L),col=cf.id==='COL'||!!cf.cfCol,T=L.teams,me=L.me,myc=T[me].conf,sub=lgSubs();   /* v2.42: a shaped league with conferences and no divisions shows the CONF column like the college format */
 if(!lgSubsAll().some(x=>x[0]===ST.tab))ST.tab='st';
 if(!(ST.cf>=0&&ST.cf<cf.nc))ST.cf=myc;
 const wlt=r=>{const y=r;return y.w+'-'+y.l+(y.t?'-'+y.t:'')},poX=false,sw=id=>`<i class="sw" style="background:${T[id].col.c}"></i>`,youI=`<span class="you" role="img" aria-label="YOUR TEAM">${lgStar('#ffd400')}</span>`;
 const who=(id,pre)=>`<td class="nm"><span class="in">${(pre||'')}${id===me?youI:sw(id)}${ST.tab!=='t25'&&ST.tab!=='po'&&lgRk(id)?`<span class="rkn" aria-label="RANKED ${lgRk(id)}">${lgRk(id)}</span>`:''}<span class="tn">${T[id].name}</span></span></td>`;
 /* v3.00: every playoff game played, newest round first (the champion line is above them); used by PLAYOFFS (TABLE) and SCORES. Standard leagues only: an old classic league keeps no stored games. */
 const poRes=()=>{const R=L.poRes;if(!R||!R.length)return'';const SH=S&&S.std&&S.std.shape,tot=SH?stdRoundsOf(SH):cf.rnd.length;
  return R.slice().reverse().map(g=>`<section class="sdt"><h3>${hmEsc((cf.rnd[g.r]||'ROUND '+(g.r+1))+(SH&&SH.co&&g.r===tot-1&&g.games.length===2?' AND CONSOLATION':''))}</h3><div class="sdc"><table class="gmt"><tbody>`+g.games.map(([a,b,pa,pb,sr])=>`<tr${a===me||b===me?' class="me"':''}>${who(a)}<td class="sc">${pa} - ${pb}${S.lnk&&sr&&sr!=='sim'?' <small>H</small>':''}</td>${who(b)}</tr>`).join('')+'</tbody></table></div></section>').join('')};
 /* v3.46: after the playoffs the STATUS column says how each team finished (CHAMPION, LOST FINAL, LOST SEMIFINAL, LOST <round>) */
 const poFin=id=>{if(L.champ===id)return'CHAMPION';const R=L.poRes||[],SH=S&&S.std&&S.std.shape,tot=SH?stdRoundsOf(SH):cf.rnd.length;let lr=-1;for(const g of R)for(const [a,b,pa,pb] of g.games){if(g.r===tot-1&&g.games.length>1&&a!==L.champ&&b!==L.champ)continue;if((a===id&&pa<pb)||(b===id&&pb<pa))lr=Math.max(lr,g.r)}
  if(lr<0)return'OUT';return lr===tot-1?'LOST FINAL':lr===tot-2?'LOST SEMIFINAL':'LOST '+String(cf.rnd[lr]||'ROUND '+(lr+1)).toUpperCase()};
 const poChamp=()=>L.champ!=null?`<p class="stp gold">${sc(`CHAMPION: ${T[L.champ].name}`)}</p>`:'';
 let body='',seg='';
 if(ST.tab==='st'){
  const c=ST.cf,ds=Array.from({length:cf.dv},(_,d)=>d);
  if(c===myc)ds.sort((a,b)=>(lgDivIds(c,b,cf).includes(me)?1:0)-(lgDivIds(c,a,cf).includes(me)?1:0)||a-b); /* my division first */
  seg=cf.nc>1?`<div class="seg" role="group" aria-label="CONFERENCE">${L.conf.slice(0,cf.nc).map((n,i)=>`<button type="button" class="sb${i===c?' on':''}" data-st="c${i}" aria-pressed="${i===c}">${hmEsc(n)}</button>`).join('')}</div>`:'';
  const SHp=S&&S.std&&S.std.shape,cfr=S&&S.std?!!(SHp&&!SHp.dv&&SHp.nc>1):cf.id==='COL',col2=col||cfr;   /* v3.57: the rule that orders the table is said under it; CONF stays on screen when it decides */
  body=ds.map(d=>{const ids=lgOrder(lgDivIds(c,d,cf)),hot=ids.includes(me);
   return`<section class="sdt${hot?' hot':''}"><h3>${hmEsc(L.conf[c]+(cf.dv>1?' '+L.div[d]:''))}</h3><div class="sdc"><table${cfr?' class="cfr"':''}><thead><tr><th class="rk"><span class="vh">RANK</span></th><th class="nm">TEAM</th><th>W-L-T</th>${col2?'<th class="ccf">CONF</th>':'<th class="x2 ccf">CONF</th>'}<th class="cdf">DIF</th><th class="x1 cpf">PF</th><th class="x1 cpa">PA</th></tr></thead><tbody>`+
    ids.map((id,i)=>{const r=L.rec[id],q=r,df=(q.pf||0)-(q.pa||0);   /* v2.91: W-L-T, DIF, PF and PA include the playoff games played (r.x); the order and CONF stay the regular season */
     return`<tr${id===me?' class="me"':''}><td class="rk">${i+1}</td>${who(id)}<td>${wlt(r)}</td><td class="${col2?'':'x2 '}ccf">${(r.cw||0)+'-'+(r.cl||0)}</td><td class="cdf">${df>0?'+'+df:df}</td><td class="x1 cpf">${q.pf||0}</td><td class="x1 cpa">${q.pa||0}</td></tr>`}).join('')+'</tbody></table></div></section>'}).join('')+`<p class="stp str">${cfr?'Ranked by conference record (CONF).':'Ranked by overall record.'}</p>`+(poX?`<p class="stp">${sc(`W-L-T, DIF, PF AND PA INCLUDE PLAYOFF GAMES. TEAMS STAY IN REGULAR SEASON ORDER.`)}</p>`:'')}
 else if(ST.tab==='sc'){
  body=`<section class="sdt"><h3>${hmEsc(T[me].name)} - ${cf.games} GAMES</h3><div class="sdc"><table class="sct"><thead><tr><th>WK</th><th></th><th class="nm">OPPONENT</th><th class="x1 cpa">TYPE</th><th class="rs">RESULT</th></tr></thead><tbody>`+L.sched.map((_,w)=>{const o=lgOpp(w,me),r=(L.res||[])[w],nx=!r&&w===S.week&&S.phase==='reg'&&!S.over;
   return`<tr${nx?' class="nx"':''}><td>${w+1}</td><td>${lgHomeWk(w)?'VS':'AT'}</td>${who(o)}<td class="x1 cpa">${LG_KIND[lgKind(me,o)]||''}</td><td class="rs ${r?(r[0]==='W'?'win':r[0]==='L'?'lose':''):''}">${r||(nx?'NEXT':'')}</td></tr>`}).join('')+'</tbody></table></div></section>'}
 else if(ST.tab==='t25'){   /* v2.64: the TOP 25 poll (lg-std 1.6): L.t25 = {w: weeks counted, r: team ids best first, p: the list a week earlier} */
  const Q=L.t25,pv=Q.p||[],mv=id=>{if(!pv.length)return'';const k=pv.indexOf(id);if(k<0)return`<span class="t25n">NEW</span>`;const d=k-Q.r.indexOf(id);return d>0?`<span class="t25u" aria-label="UP ${d}">&#9650;${d}</span>`:d<0?`<span class="t25d" aria-label="DOWN ${-d}">&#9660;${-d}</span>`:'<span class="t25s" aria-label="NO CHANGE">-</span>'};
  body=`<section class="sdt${Q.r.includes(me)?' hot':''}"><h3>${lgRkName()} - ${Q.w?(Q.w>cf.games?'AFTER CONFERENCE ROUND '+(Q.w-cf.games):'AFTER WEEK '+Q.w):'PRESEASON'}</h3><div class="sdc"><table class="pot t25"><thead><tr><th class="rk"><span class="vh">RANK</span></th><th class="nm">TEAM</th><th>W-L-T</th><th><span class="vh">MOVE</span></th></tr></thead><tbody>`+
   Q.r.map((id,i)=>`<tr${id===me?' class="me"':''}><td class="rk">${i+1}</td>${who(id)}<td>${wlt(L.rec[id])}</td><td>${mv(id)}</td></tr>`).join('')+'</tbody></table></div></section>'+
   (poX?`<p class="stp">${sc(`W-L-T INCLUDES PLAYOFF GAMES.`)}</p>`:'')+(Q.r.includes(me)?'':`<p class="stp">${sc(`YOUR TEAM IS NOT IN THE ${lgRkName()}.`)}</p>`)}
 else if(ST.tab==='po'){
  const pvNote=!L.po&&L.pv?`<p class="stp pvn">${sc(`CURRENT PICTURE ONLY: THE PLAYOFF FIELD IF THE SEASON ENDED NOW (${L.pv.wk?'AFTER WEEK '+L.pv.wk+' OF '+cf.games:'NO GAMES PLAYED YET'}). IT CHANGES EVERY WEEK AND IS NOT SET UNTIL WEEK ${cf.games} IS PLAYED.`)}</p>`:'';   /* v2.69 */
  if(!L.po&&L.pv&&!L.pv.wk&&!(S&&S.week>0))body=`<p class="stp">The playoff picture starts after week 1.</p>`;   /* v3.37: no 0-0 table before a game is played */
  else if(!L.po&&!L.pv)body=`<p class="stp">${sc(`THE PLAYOFF SEEDS ARE SET AFTER WEEK ${cf.games}.<br>${cf.poTxt}`)}</p>`;
  else if(lgPv()==='b'&&(brk=lgBracket(L,cf))){body=pvNote+brk+(L.champ!=null?`<p class="stp gold">${sc(`CHAMPION: ${T[L.champ].name}`)}</p>`:'')+lgNatLine(L);seg=lgPvSeg()}
  else{if(S&&S.std)seg=lgPvSeg();const P=L.po||L.pv,cfs=P.stage?P.stage==='conf':false;   /* v2.64: a league with conference playoffs shows the conference brackets first, then the national one */
   const sec=(sd,c,al,head,ccm)=>`<section class="sdt${sd.includes(me)?' hot':''}"><h3>${hmEsc(head)}</h3><div class="sdc"><table class="pot"><thead><tr><th class="rk"><span class="vh">SEED</span></th><th class="nm">TEAM</th><th>STATUS</th></tr></thead><tbody>`+
    sd.map((id,i)=>`<tr${id===me?' class="me"':''}><td class="rk">${i+1}</td>${who(id)}<td>${((col||P.stage)&&(P.cc||[]).includes(id)&&ccm?`<span class="ccl">${hmEsc(String((L.conf[(T[id]&&T[id].conf)|0])||'CONFERENCE').toUpperCase())} CHAMPION</span> `:'')+(L.champ!=null&&L.po?poFin(id):al[c].includes(id)||L.champ===id?'IN':'OUT')}</td></tr>`).join('')+'</tbody></table></div></section>';
   body=pvNote+(P.stage?(cfs?'':sec(P.seeds[0],0,P.alive,'NATIONAL PLAYOFF',true)):P.seeds.map((sd,c)=>sec(sd,c,P.alive,cf.id==='COL'?'12 TEAM PLAYOFF':cf.one?sd.length+' TEAM PLAYOFF':L.conf[c],true)).join(''))+
    (P.stage?P.cs.map((sd,c)=>sec(sd,c,P.aliveC,(L.conf[c]||'')+' PLAYOFF',false)).join(''):'')+
    poRes()+(L.champ!=null?poChamp():L.po?`<p class="stp">${sc(`NEXT ROUND: ${cf.rnd[L.po.round]||''}`)}</p>`:'')+lgNatLine(L)}}
 else{
  body=poChamp()+poRes()+`<section class="sdt"><h3>WEEK ${L.scores.w} RESULTS</h3><div class="sdc"><table class="gmt"><tbody>`+L.scores.games.map(([a,b,pa,pb,sr])=>`<tr${a===me||b===me?' class="me"':''}>${who(a)}<td class="sc">${pa} - ${pb}${S.lnk&&sr&&sr!=='sim'?' <small>H</small>':''}</td>${who(b)}</tr>`).join('')+'</tbody></table></div></section>'}
 const kb=`<button type="button" class="sb keyb stI${ST.key?' on':''}" data-st="key" aria-expanded="${!!ST.key}" aria-label="KEY: what the columns mean"><i>i</i></button>`;   /* v4.75 (#157): KEY behind the (i) */
 const all=lgSubsAll(),vw=(a,b)=>all.some(x=>x[0]===b[0])?`<div class="seg stvw" role="group" aria-label="View">${[a,b].map(([k,l])=>`<button type="button" class="sb${ST.tab===k?' on':''}" data-st="${k}" aria-pressed="${ST.tab===k}">${hmEsc(l)}</button>`).join('')}</div>`:'';
 const inner=lgTabTop(ST.tab)==='st'?vw(['st','TABLE'],['t25',lgRkName()]):lgTabTop(ST.tab)==='sc'?vw(['sc','YOUR GAMES'],['gm','SCORES']):'';
 const key=ST.key?`<dl class="lgkey">${(LG_KEYS[ST.tab]||[]).map(([a,b])=>`<dt>${a==='STAR'?youI:a}</dt><dd>${sc(b)}</dd>`).join('')}</dl>`:'';
 const bare=UI.stS?`<div class="stbare"><button type="button" class="sb" data-st="back" aria-label="BACK">BACK</button><div class="seg" role="tablist" aria-label="Section">${sub.map(([k,l])=>`<button type="button" role="tab" class="sb${lgTabTop(ST.tab)===k?' on':''}" aria-selected="${lgTabTop(ST.tab)===k}" data-st="${k}">${l}</button>`).join('')}</div></div>`:'';
 /* v2.71 A3: the conference picker, KEY and the sync row of a linked league sit BELOW the table (the table is what you came for); the TABLE / BRACKET switch of PLAYOFFS stays on top because it changes the view */
 const top=(ST.tab==='po'&&seg?`<div class="sttool">${seg}</div>`:'')+(inner?`<div class="sttool">${inner}</div>`:''),bot=`<div class="sttool stbot">${ST.tab==='po'?'':seg}${kb}</div>`;
 $('stand').innerHTML=`${bare}<div class="stbody">${top}${body}${bot}${key}${lnTag()}</div>`;lgFitSoon()}
/* v3.87 (lg-std 1.11): a league with playoffs by rank, before its national field is set: the national playoff if the season ended now = the top N of the current ranking */
function lgNatLine(L){try{const sh=S&&S.std&&S.std.shape;if(!sh||!sh.pr)return'';const P=L.po;if(P&&P.seeds&&P.seeds.length&&!(P.stage==='conf'))return'';
 const r=(L.t25&&L.t25.r)||[],n=sh.po|0;if(!r.length||!n)return'';
 return`<p class="stp natl">${sc('NATIONAL PLAYOFF IF THE SEASON ENDED NOW: ')}${r.slice(0,n).map((id,i)=>(i+1)+' '+hmEsc(L.teams[id]?L.teams[id].name:'')).join(', ')}</p>`}catch(e){return''}}
/* v2.71 A3: team names are never cut with "...". When a name does not fit, the columns go in this order: PA, PF, DIF (then CONF); W-L-T always stays; a name that still does not fit wraps to two lines. */
const LG_HIDE=['h1','h2','h3','h4'];
function lgFit(){try{const r=$('stand');if(!r||!r.offsetParent&&!r.getClientRects().length)return;
 const ts=[...r.querySelectorAll('.sdc table')],cut=t=>[...t.querySelectorAll('.tn')].some(e=>e.scrollWidth>e.clientWidth+1);
 ts.forEach(t=>t.classList.remove('wr',...LG_HIDE));
 let lv=0;   /* the same columns go on every table of the screen, so the divisions line up */
 ts.forEach(t=>{if(!t.querySelector('.cpa'))return;let n=0;for(;n<LG_HIDE.length;n++){if(!cut(t))break;t.classList.add(LG_HIDE[n])}lv=Math.max(lv,n);LG_HIDE.forEach(c=>t.classList.remove(c))});
 ts.forEach(t=>{if(t.querySelector('.cpa'))for(let n=0;n<lv;n++)t.classList.add(LG_HIDE[n]);if(cut(t))t.classList.add('wr')});
 r.querySelectorAll('.stbare>.seg').forEach(g=>{const o=g.querySelector('.sb.on');if(o){const L=o.offsetLeft-g.offsetLeft,R=L+o.offsetWidth;if(R>g.scrollLeft+g.clientWidth)g.scrollLeft=R-g.clientWidth+8;else if(L<g.scrollLeft)g.scrollLeft=Math.max(0,L-8)}});
 r.querySelectorAll('.bdw').forEach(w=>{w.classList.remove('ab');if([...w.querySelectorAll('.bdnm')].some(e=>e.scrollWidth>e.clientWidth+1))w.classList.add('ab')})}catch(e){quiet('lg:lgFit',e)}}   /* v3.57: a bracket whose names don't fit uses team codes */
function lgFitSoon(){lgFit();try{requestAnimationFrame(lgFit)}catch(e){quiet('lg:lgFitSoon',e)}if(!lgFitSoon.ro&&window.ResizeObserver&&$('stand')){lgFitSoon.ro=new ResizeObserver(()=>{if(lgFitSoon.w!==$('stand').clientWidth){lgFitSoon.w=$('stand').clientWidth;lgFit()}});lgFitSoon.ro.observe($('stand'))}}
$('stand').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ln){lnHubClick(b.dataset.ln);return}const k=b.dataset.st;if(!k)return;
 if(k==='back'){if(S.over&&$('season').innerHTML)showSeasonEnd();else renderHub();return}
 if(k==='key')ST.key=!ST.key;else if(k==='pvt'||k==='pvb')lgPvSet(k==='pvb'?'b':'t');else if(/^c\d+$/.test(k))ST.cf=+k.slice(1);else ST.tab=k;
 lgStand();shDraw();const f=$('stand').querySelector('[data-st="'+k+'"]');if(f)try{f.focus({preventScroll:true})}catch(x){quiet('lg:onclick',x)}};
