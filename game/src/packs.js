/* ---------- v5.75 (#446, #447, #449): CONTENT PACKS ----------
   Content that can change without a game version: a folder beside the page, packs/<name>/current.json (D:\Pigskin\packs\<name>\). Today: cosmetics (rt.js), daily (dl.js), presets (lg.js).
   THE RULES: data only (no code, no plays, no balance numbers). The game always holds its own copy, so with no pack, no connection or a broken file it plays as it did, and says nothing. An entry that makes
   no sense is left out and the rest is used. The last good pack stays on the phone (pixelPigskin.pk.<name>), read again at most every 10 minutes.
   This file: the loader (the seasons folder, sea.js, reads its files with it too), then one PURE check per pack: what the file says -> what the game uses. tests/packs-check.js runs the same checks.
   How to change a pack: claude/pixel-pigskin-packs-how-to.md. */
const PKS={r:{},at:{},ld:{},on:{}};
/* a file beside the page: fresh = ask the network every time; else the copy in the cache a release keeps, first */
async function pkGet(U,fresh){let c=null;try{c=await window.caches.open(typeof IS_BETA!=='undefined'&&IS_BETA?'pixel-pigskin-sndb':'pixel-pigskin-snd')}catch(e){quiet('packs:pkGet',e)}
 if(!fresh&&c){const h=await c.match(U).catch(()=>null);if(h)return h.json()}
 const r=await fetch(U,fresh?{cache:'no-cache'}:{});if(!r.ok)throw new Error(String(r.status));if(!fresh&&c)c.put(U,r.clone()).catch(()=>{});return r.json()}
const pkNet=()=>typeof fetch==='function'&&typeof location!=='undefined'&&location.protocol!=='file:';
/* a pack and what takes it: use(data) returns true when it could be used. The last good copy is used at once. window.__PACKS = {name: data}: tests only */
function pkReg(name,use){PKS.r[name]=use;try{const w=typeof window!=='undefined'&&window.__PACKS,o=w?w[name]:JSON.parse(localStorage.getItem('pixelPigskin.pk.'+name)||'null');if(o)PKS.on[name]=!!use(o)}catch(e){quiet('packs:pkReg',e)}}
/* read it again; then() runs when it changed. Resolves when done */
function pkLoad(name,then){if(!PKS.r[name]||typeof window==='undefined'||window.__PACKS||!pkNet()||Date.now()-(PKS.at[name]||0)<6e5)return Promise.resolve(false);
 const p=PKS.ld[name]||(PKS.ld[name]=pkGet('packs/'+name+'/current.json',true).then(o=>{const k='pixelPigskin.pk.'+name,t=JSON.stringify(o),was=localStorage.getItem(k);PKS.at[name]=Date.now();if(t===was&&PKS.on[name])return false;if(!PKS.r[name](o))return false;PKS.on[name]=true;try{localStorage.setItem(k,t)}catch(e){/*fine: storage*/}return true}).catch(()=>false).then(ch=>{delete PKS.ld[name];return ch}));
 return p.then(ch=>{if(ch&&then)try{then()}catch(e){quiet('packs:pkLoad',e)}return ch})}
/* go() now, or after the first read of this visit (3 s at most) */
function pkFirst(name,go){if(PKS.at[name]||typeof window!=='undefined'&&window.__PACKS||!pkNet()||navigator.onLine===false){go();return}let d=0;const f=()=>{if(!d){d=1;go()}};pkLoad(name).then(f);setTimeout(f,3000)}
function pkIdle(){try{Object.keys(PKS.r).forEach((n,i)=>setTimeout(()=>pkLoad(n),3000+i*700))}catch(e){quiet('packs:pkIdle',e)}}
/* ----- the checks: {ok, ...what to use, bad: [what was left out]} ----- */
const PK_HEX=/^#[0-9a-f]{6}$/,PK_ID=/^[a-z][a-z0-9-]{1,15}$/;
/* need: 0 = everyone; 1 to 10 = a rank reached (COPPER 1 ... HALL OF FAME 10); 'S01 7' = that rank or better as your best of season 1; 'DAILY 7' = a 7-day streak */
const pkNeed=n=>Number.isInteger(n)&&n>=0&&n<=10||typeof n==='string'&&/^(S\d\d ([1-9]|10)|DAILY [1-9]\d{0,2})$/.test(n);
/* a picture part: shapes only; it is drawn as an <img> or a path, never put in the page as it is */
const pkSvg=x=>typeof x==='string'&&x.length>10&&x.length<60000&&!/<\s*(script|foreignObject|iframe|image|a)\b|\bon[a-z]+\s*=|javascript:|(href|src)\s*=\s*["'](?!#)|url\((?!["']?#)/i.test(x);
/* COSMETICS: base = the game's own lists {logos:[[id,name,need]], mid, ez, badge, extras:{id:need}, tiers}. An entry with an id of the game's changes its name or need; a new logo needs path, a new midfield needs svg */
function cosCheck(o,B){const bad=[],R={ok:false,bad};if(!o||typeof o!=='object'||o.v!==1){bad.push('v is not 1');return R}
 for(const k of['logos','mid','ez','badge']){const out=B[k].map(x=>x.slice(0,3)),seen=new Set();for(const e of Array.isArray(o[k])?o[k]:[]){const id=e&&e.id,at=k+' '+id,i=out.findIndex(x=>x[0]===id);
   if(typeof id!=='string'||seen.has(id)){bad.push(at+': no id, or twice');continue}seen.add(id);
   if(typeof e.name!=='string'||!/^[A-Za-z0-9 '&-]{1,18}$/.test(e.name)||!pkNeed(e.need)){bad.push(at+': name or need');continue}
   if(i>=0&&i<B[k].length){out[i]=[id,e.name,e.need];continue}
   if(!PK_ID.test(id)||out.length>=60){bad.push(at+': the id');continue}
   if(k==='logos'){if(typeof e.path!=='string'||e.path.length>3000||!/^M[MmLlHhVvCcSsQqTtAaZz0-9 ,.\-]+$/.test(e.path)){bad.push(at+': no path');continue}out.push([id,e.name,e.need,e.path])}
   else if(k==='mid'){if(!pkSvg(e.svg)){bad.push(at+': no svg');continue}out.push([id,e.name,e.need,e.svg])}
   else bad.push(at+': the game can\'t draw it (new ones need a game version)')}R[k]=out}
 R.extras=Object.assign({},B.extras);for(const k in o.extras||{})if(k in B.extras&&pkNeed(o.extras[k]))R.extras[k]=o.extras[k];else bad.push('extras '+k);
 const T=o.tiers,tk=x=>Array.isArray(x)&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<=10&&typeof x[1]==='string'&&x[1].length<=16&&typeof x[2]==='string'&&x[2].length<=70;
 if(Array.isArray(T)&&T.length&&T.length<=6&&T.every(tk)&&T[0][0]===0)R.tiers=T.map(x=>x.slice(0,3));else{R.tiers=B.tiers;if(T!==undefined)bad.push('tiers')}
 R.ok=true;return R}
/* DAILY: {v:1, days:{"20270101":{k, ...}}}: k = the kind; the rest is optional (the day's own numbers fill it in). -> {ok, days} */
const DL_LIM={'2MIN':{t:[15,90],at:[5,60],df:[0,7]},RZ:{t:[90,90],at:[80,99],df:[0,0],plays:[3,8]},FGR:{t:[8,60],at:[20,75],df:[0,7]},CB:{t:[40,90],at:[5,60],df:[1,16]},KILL:{t:[20,75],at:[10,60],df:[-14,-1]},GAUNT:{t:[90,90],at:[5,60],df:[0,0]}};
function dlCheck(o){const bad=[],days={},R={ok:false,days,bad};if(!o||typeof o!=='object'||o.v!==1||!o.days||typeof o.days!=='object'){bad.push('v is not 1, or no days');return R}
 const IN=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 for(const d of Object.keys(o.days).slice(0,800)){const e=o.days[d],m=/^(20\d\d)(\d\d)(\d\d)$/.exec(d),L=e&&DL_LIM[e.k],no=w=>bad.push(d+': '+w);
  if(!m||new Date(Date.UTC(+m[1],m[2]-1,+m[3])).toISOString().slice(0,10)!==m[1]+'-'+m[2]+'-'+m[3]){no('not a date');continue}if(!L){no('kind '+(e&&e.k));continue}
  const u=Object.keys(e).filter(k=>!['k','name','me','op','t','at','to','plays','riv','lv','tw'].includes(k));if(u.length)no('unknown '+u.join(', ')+' (left out)');
  if((e.me!==undefined)!==(e.op!==undefined)||e.me!==undefined&&!(IN(e.me,0,60)&&IN(e.op,0,60)&&e.op-e.me>=L.df[0]&&e.op-e.me<=L.df[1]&&e.me!==1&&e.op!==1)){no('the score (you '+e.me+', them '+e.op+')');continue}
  if(e.t!==undefined&&!IN(e.t,L.t[0],L.t[1])){no('t '+e.t+' ('+L.t.join(' to ')+')');continue}if(e.at!==undefined&&!IN(e.at,L.at[0],L.at[1])){no('at '+e.at+' ('+L.at.join(' to ')+')');continue}
  if(e.to!==undefined&&!IN(e.to,0,3)){no('to '+e.to);continue}if(e.plays!==undefined&&!(L.plays&&IN(e.plays,L.plays[0],L.plays[1]))){no('plays '+e.plays);continue}
  if(e.riv!==undefined&&!IN(e.riv,0,9)){no('riv '+e.riv);continue}if(e.lv!==undefined&&!(typeof e.lv==='number'&&e.lv>=1&&e.lv<=9.9)){no('lv '+e.lv);continue}
  if(e.tw!==undefined&&!['','rain','noto','nosug'].includes(e.tw)){no('tw '+e.tw);continue}if(e.name!==undefined&&!(typeof e.name==='string'&&/^[A-Z0-9 '!-]{3,20}$/.test(e.name))){no('name '+e.name);continue}
  days[d]=e}
 R.ok=true;return R}
/* PRESETS: {v:1, sets:{NFL, COL, SIFA, ...}}: team names, colors, conference and division names. fmt NFL = 32 teams, 2 conferences, 4 divisions; COL = 60, 6 conferences. -> {ok, sets} */
function lgpCheck(o){const bad=[],sets={},R={ok:false,sets,bad};if(!o||typeof o!=='object'||o.v!==1||!o.sets||typeof o.sets!=='object'){bad.push('v is not 1, or no sets');return R}
 const nm=(L,n,m)=>Array.isArray(L)&&L.length===n&&L.every(x=>typeof x==='string'&&x.length<=m&&/^[A-Z0-9 .'&-]+$/.test(x))&&new Set(L).size===n;
 for(const k of Object.keys(o.sets).slice(0,12)){const s=o.sets[k],no=w=>bad.push(k+': '+w),f=k==='NFL'||k==='COL'?k:s&&s.fmt,n=f==='NFL'?32:f==='COL'?60:0;if(!/^[A-Z]{2,8}$/.test(k)||!n){no('the name of the set, or fmt');continue}
  if(!nm(s.names,n,16)){no('names: '+n+' different ones, capitals, up to 16');continue}
  if(s.cols!==undefined&&!(Array.isArray(s.cols)&&s.cols.length===n&&s.cols.every(c=>PK_HEX.test(c)||Array.isArray(c)&&c.length===2&&c.every(x=>PK_HEX.test(x))))){no('cols');continue}
  if((s.conf!==undefined||s.div!==undefined)&&!(nm(s.conf,f==='NFL'?2:6,14)&&(f==='NFL'?nm(s.div,4,10):s.div===undefined))){no('conf or div');continue}
  if(s.league!==undefined&&!(typeof s.league==='string'&&/^[A-Z0-9 .'&-]{2,16}$/.test(s.league))||s.label!==undefined&&!(typeof s.label==='string'&&/^[A-Z0-9 '&-]{2,12}$/.test(s.label))){no('league or label');continue}
  sets[k]=s}
 R.ok=true;return R}
