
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
function lgHub(){$('hub').innerHTML=hbHub();show('hub');bkNag()} /* v1.91: the layout lives in hb.js */

/* v2.03 UI step 3: LEAGUE. Sub-tabs STANDINGS / SCHEDULE / PLAYOFFS / SCORES live in the shell's #sub strip (sh.js); standings opened from SEASON END (UI.stS, no shell) draw the same strip inline next to a BACK button. Tables sit in a container (.sdc) and show more columns as it gets wider (CSS container queries in head.html), so nothing is tied to a device. There is no streak or team-code data, so no STK and no 3-letter names. */
const ST={tab:'st'};
/* v2.67: the poll is called TOP 25 in COLLEGE and RANKING in a custom league; the rank number goes beside the team name on NEXT GAME, standings, scores and the scoreboard */
function lgRk(id){try{const L=S&&S.lg;if(!L||S.sbx||!L.t25||!L.t25.r)return 0;const i=L.t25.r.indexOf(id);return i<0?0:i+1}catch(e){return 0}}
const lgRkT=id=>{const r=lgRk(id);return r?'#'+r+' ':''};
const lgSubs=()=>LGX.tabs();
function lgOpenStand(fromSeason){UI.stS=fromSeason===true;ST.tab='st';LGX.reset();show('stand');lgStand()} /* v2.01: fromSeason = opened from SEASON END: no nav shell, keeps its BACK. v2.03: always opens on STANDINGS, in my conference */
function lgTab(k){ST.tab=k;LGX._d.all=false;lgStand();shDraw()}
const lgStand=()=>LGX.draw();   /* v5.96 (#608): the league pages live in lgx.js */
/* v3.87 (lg-std 1.11): a league with playoffs by rank, before its national field is set: the national playoff if the season ended now = the top N of the current ranking */
function lgNatLine(L){try{const sh=S&&S.std&&S.std.shape;if(!sh||!sh.pr)return'';const P=L.po;if(P&&P.seeds&&P.seeds.length&&!(P.stage==='conf'))return'';
 const r=(L.t25&&L.t25.r)||[],n=sh.po|0;if(!r.length||!n)return'';
 return`<p class="stp natl">${sc('NATIONAL PLAYOFF IF THE SEASON ENDED NOW: ')}${r.slice(0,n).map((id,i)=>(i+1)+' '+hmEsc(L.teams[id]?L.teams[id].name:'')).join(', ')}</p>`}catch(e){return''}}
