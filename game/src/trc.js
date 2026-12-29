/* ---------- v6.19 (#636) RINGS AND TITLES IN THE ACCOUNT ----------
   KNOCKOUT rings (ko.js) and league titles (tro.js) go with the account and a friend sees them on the profile. Two short texts on profiles/{uid}, both optional:
     rg = ten ranks, 'titles:tries:best round' with commas, e.g. 3:7:5,0:0:0,...      ti = JSON [[league id, league, team, [season or 0, ...]], ...], at most 4000 characters (what doesn't fit stays on the phone)
   TWO PHONES: rings take the higher number of each; of a league the longer list wins, a league the phone doesn't know is added. Nothing is ever taken away. A league with friends is known by its online id, any other
   by its own id, else by the same names with seasons that fit together (the same league brought over by a code).
   Written by itself: rules without rg and ti refuse it, then it is tried once a session and nothing else is touched.
   One name: TRC.      TRC.soon() send what changed      TRC.rings(txt), TRC.titles(txt) a friend's texts, checked: rows like KO.rings() / TRO.titles(), null = not shared      TRC.take(p) take over what the account has ---------- */
const TRC=(()=>{
const D={no:false,ct:0},RE=/^\d{1,5}:\d{1,5}:[0-5](,\d{1,5}:\d{1,5}:[0-5]){9}$/,MAX=4000;
const readRg=t=>typeof t==='string'&&RE.test(t)?t.split(',').map(x=>x.split(':').map(Number)):null;
const rings=t=>{const q=readRg(t);return q&&q.map(([n,tries,best])=>({n,step:KO.step(n),tries,best}))};
const rgTxt=()=>KO.rings().map(r=>[clamp(r.n,0,99999),clamp(r.tries,0,99999),clamp(r.best,0,5)].join(':')).join(',');
/* rows: one per league, {i, l, t, s} */
const rowsOf=L=>{const M=new Map();for(const[i,l,t,s]of L){const r=M.get(i)||{i,l,t,s:[]};r.t=t;r.s.push(s|0);M.set(i,r)}return[...M.values()]};
function readTi(t){if(typeof t!=='string'||t.length>MAX)return null;try{const a=JSON.parse(t);if(!Array.isArray(a))return null;return a.slice(0,150).filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&x[0]&&Array.isArray(x[3])&&x[3].length).map(x=>({i:x[0].slice(0,40),l:String(x[1]||'').slice(0,30),t:String(x[2]||'').slice(0,30),s:x[3].slice(0,99).map(n=>Number.isInteger(n)&&n>0&&n<1e4?n:0)}))}catch(e){return null}}
const flat=R=>R.flatMap(r=>r.s.map(s=>[r.i,r.l,r.t,s])),titles=t=>{const R=readTi(t);return R&&flat(R)};
const ordered=R=>R.slice().sort((a,b)=>b.s.length-a.s.length||(a.l+a.t+a.i<b.l+b.t+b.i?-1:1)),pack=R=>JSON.stringify(R.map(r=>[r.i,r.l,r.t,r.s]));
/* my rows as they go up: the online id for a league with friends; the leagues with the fewest titles stay behind when it gets too long */
function upRows(){const K=TRO.online();return rowsOf(TRO.titles()).map(r=>Object.assign(r,{own:r.i,i:K[r.i]||r.i}))}
function topRows(){const R=ordered(upRows());while(R.length&&pack(R).length>MAX)R.pop();return R}
const sig=R=>JSON.stringify(R.map(r=>JSON.stringify([r.l,r.t,r.s])).sort());   /* the ids may differ from phone to phone */
const fits=(a,b)=>{const[x,y]=a.s.length<=b.s.length?[a,b]:[b,a];return a.l===b.l&&a.t===b.t&&x.s.every(n=>!n||y.s.includes(n))};
/* the account's rows into mine; true = something changed */
function mergeTi(C){const R=upRows(),used=new Set(),live=new Set(rdIdx().map(e=>e.id));let ch=false;const left=[];
 const best=(m,c)=>{used.add(m);if(c.s.length>m.s.length||c.s.length===m.s.length&&!live.has(m.own)&&JSON.stringify([c.l,c.t,c.s])!==JSON.stringify([m.l,m.t,m.s])){m.l=c.l;m.t=c.t;m.s=c.s;ch=true}};
 for(const c of C){const m=R.find(r=>r.i===c.i&&!used.has(r));if(m)best(m,c);else left.push(c)}
 for(const c of left){const m=R.find(r=>!used.has(r)&&fits(r,c));if(m)best(m,c);else{const n=Object.assign({own:c.i},c);R.push(n);used.add(n);ch=true}}
 if(ch)TRO.save(R.flatMap(r=>r.s.map(s=>[r.own,r.l,r.t,s])));return ch}
function takeAcct(p){TRO.note();const q=readRg(p.rg),C=readTi(p.ti);if(q)KO.take(q);if(C&&C.length)mergeTi(C);soon()}
async function send(){if(D.no||!acEmail()||!FD.me)return;const up={},rg=rgTxt(),R=topRows(),was=readTi(FD.me.ti);
 if(FD.me.rg!==rg&&(FD.me.rg||/[1-9]/.test(rg)))up.rg=rg;if(R.length&&(!was||sig(was)!==sig(R)))up.ti=pack(R);
 if(!Object.keys(up).length)return;const c=await fdConn();try{await c.ad.update('profiles/'+c.uid,Object.assign({},up,{t:Date.now()}));Object.assign(FD.me,up)}catch(e){if(e&&e.code==='permission-denied')D.no=true;else throw e}}
function soon(){if(!D.ct)D.ct=setTimeout(()=>{D.ct=0;send().catch(()=>{})},3000)}   /* the first one counts: FRIENDS refreshes itself and would push it back again and again */
onFdSync('trophies',{after({p}){try{if(p)takeAcct(p)}catch(e){quiet('trc:sync',e)}}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{TRC})}catch(e){quiet('trc:start',e)}});
return{soon,send,take:takeAcct,rings,titles,_d:D}})();
