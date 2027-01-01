/* ---------- v5.98 (#622, Gameplay) KNOCKOUT, STAGE 1: THE RULES of the daily 32-team tournament. No screen, no words for the player here (Build), no rings drawn (Art). Plan: claude/pixel-pigskin-knockout-plan.md
   One tournament a day (the Eastern date, dl.js dlDay). Five games; a loss ends it until the next day. Your rating is fixed at the start and NEVER changes from it: this file only reads rkLoad().r.
   THE FIELD comes from the date and your rating by seed (no Math.random), so it is the same after a reload. W = how far below your rating the team you meet in each round plays (off() = at yours), Q = seconds a quarter.
   Measured: claude/pixel-pigskin-knockout-numbers.md.
   ONE TRY: begin() writes "a game is running" before the kickoff. Whatever closes the app, the next status() is 'resume': the same round, never a new tournament. If the saved game itself is gone, again() gives
   that round once more; a second time it is a loss. The latest day seen is kept, so a clock set back opens nothing. A game begun before midnight may be finished; after it the rest of that day's bracket is closed ('late'),
   but a FINAL won after midnight counts.
   KO.status()  'place' no rating yet | 'new' | 'next' the next round is ready | 'resume' a game is running | 'out' | 'won' | 'late'
   KO.begin(my team's name, 'new' on GRIDIRON: the engine stays the one the tournament began with)  -> game() and marks it running (from 'new' and 'next' only, else null)
   KO.game()    {day, eng 'new' or null, rd 0..4, name, q, opp:{n, col, off, def}, ko} : ko goes on G.ko (df.js, ds.js, tn.js, p2.js, pe.js, penew.js read it); S.diff = ko.lv, both teams flat 5 but opp's off / def (weaker in LOW's rounds)
   KO.finish(me, op) -> {win, rd, end, ring:{k, n, step} or null}; null when no game is running or it is a tie (play overtime). KO.forfeit() = a loss. KO.again() see above. KO.undo() the running game was left early (lve.js): 'next' again
   KO.take(rows) the account's ten [titles, tries, best], the higher number of each stays (trc.js, v6.19)
   KO.peek(my team's name) -> {view, game} before the first game, nothing is written
   KO.view()    the bracket, only as far as you have played: {day, r, k, rounds:[[{a, b, s:[a, b] or null, w}]], teams, me}; a, b, w = team numbers, null = not known yet
   KO.rings()   ten of {n titles, step 0..4, tries, best 0..5 games won in one tournament}; KO.step(n): 1, 3, 5, 10 titles -> 1, 2, 3, 4 */
const KO=(()=>{
 const KEY='pixelPigskin.ko',NAMES=['ROUND OF 32','ROUND OF 16','QUARTERFINAL','SEMIFINAL','FINAL'],STEPS=[1,3,5,10],Q=[60,60,60,90,90];
 /* W: how far from your rating each round's team plays, at a rating of 200 / 500 / 800 (a straight line between, flat outside). EASIER since Dec 29 (owner: "make it easier"): an even player should win about 80 / 75 / 70 / 62 / 50 of 100, 1 title in 8 (it was 1 in 12 to 15).
    LOW: on GRIDIRON a new player gains little from a lower rating (the pack's levels stop at 1), so there the team itself is weaker too, by this much of its 5; gone at 500.
    GRIDIRON on SIM (#891, Dec 31, TEST 33, whose coverage follows the picked level): measured again, 300 games a round. The old gi rows won 90 / 88 / 83 at 500; LOW was 1.5 / 1 / .5.
    PIXEL on the levels of #904: 200 and 500 fit as they were, at 800 the first three rounds were won 91 / 85 / 77, so nearer now (-560, -450, -360 before).
    PIXEL with the new brain (#984, Jan 1): 200 and 800 fit as they were, 500 is nearer: an even player wins 84 / 79 / 67 / 62 there */
 const W={px:[[-290,-310,-410],[-230,-245,-330],[-180,-185,-260],[-75,-85,-150],[0,0,0]],gi:[[-300,-260,-340],[-250,-230,-280],[-250,-200,-215],[-110,-70,-90],[0,0,0]]},LOW=[.8,.8,.5,0,0];
 const lin=(r,a,b,c)=>r<=200?a:r<500?a+(b-a)*(r-200)/300:r<800?b+(c-b)*(r-500)/300:c;
 const off=(k,r,eng)=>Math.round(lin(r,...W[eng==='new'?'gi':'px'][k])),low=(k,r,eng)=>eng==='new'?lin(r,LOW[k],0,0):0;
 let M=null;const num=v=>Number.isInteger(v)&&v>=0,ten=a=>Array.isArray(a)&&a.length===10&&a.every(num);
 const okT=t=>!!t&&num(t.d)&&isFinite(t.r)&&t.r!==null&&Array.isArray(t.g)&&t.g.length<=5&&t.g.every(g=>Array.isArray(g)&&isFinite(g[0])&&isFinite(g[1])&&g[0]!==g[1]);
 function load(){if(M)return M;let o=null;try{o=JSON.parse(lsGet(KEY)||'null')}catch(e){o=null}
  if(!o||o.v!==1)o={v:1};if(!num(o.hi))o.hi=0;if(!okT(o.t))o.t=null;for(const k of['ring','tries','best'])if(!ten(o[k]))o[k]=Array(10).fill(0);return M=o}
 const save=()=>{try{lsSet(KEY,JSON.stringify(M))}catch(e){/*fine: storage*/}};
 function today(){const o=load(),d=dlDay();if(d>o.hi){o.hi=d;save()}return o.hi}
 const rkOfR=r=>clamp(Math.floor(r/100)-1,0,9),step=n=>STEPS.filter(s=>n>=s).length;
 const rng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const mix=(a,b)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+0x7f4a7c15|0,0xc2b2ae35);h^=h>>>13;return Math.imul(h,0x27d4eb2f)>>>0};
 /* the field: 32 slots, one is mine. The team I would meet in round k is the best of its part of the bracket (2^k teams) and plays at my rating + off(k); it wins that part, so what is shown is what I get */
 function field(d,r,name){const R=rng(mix(d,Math.round(r))),mine=Math.floor(R()*32),used=String(name||'').toUpperCase().split(' '),sh=a=>{a=a.filter(x=>!used.includes(x));for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const C=sh([...LG_CITY]),A=sh([...LG_MASC]),T=[],top=[];
  for(let k=0;k<5;k++){const b=((mine>>k)^1)<<k,w=b+Math.floor(R()*(1<<k));top[k]=w;for(let i=b;i<b+(1<<k);i++)T[i]={r:Math.round(r+off(k,r)-(i===w?0:20+R()*130))}}
  let ci=0;for(let i=0;i<32;i++){if(i===mine){T[i]={n:name||'',me:1,r};continue}let c=C[ci],a=0;while(a<A.length-1&&(c+' '+A[a]).length>15)a++;T[i].n=c+' '+A.splice(a,1)[0];T[i].hue=Math.floor(R()*360);ci++}
  return{d,r,mine,T,top}}
 const partOf=(F,s)=>{for(let k=0;k<5;k++)if((s>>k)===((F.mine>>k)^1))return k;return-1};
 function score(R){const W=[10,13,14,16,17,20,21,23,24,27,28,31,34,35],w=W[Math.floor(R()*W.length)],L=[0,3,6,7,9,10,13,14,16,17,20,21,24,27,28,31].filter(x=>x<w);return[w,L[Math.floor(Math.sqrt(R())*L.length)]]}
 /* every game of every round, given my own results g (the games I have not played stay open) */
 function all(F,g){let up=[...Array(32).keys()];const out=[];
  for(let k=0;k<5;k++){const row=[],nx=[];for(let i=0;i<up.length;i+=2){const a=up[i],b=up[i+1],R=rng(mix(mix(F.d,Math.round(F.r)),k*64+i+1000));let w=null,s=null;
    if(a===F.mine||b===F.mine){const x=g[k];if(x){s=a===F.mine?[x[0],x[1]]:[x[1],x[0]];w=s[0]>s[1]?a:b}}
    else if(a!=null&&b!=null){const pa=partOf(F,a),t=pa===partOf(F,b)?F.top[pa]:-1;w=t===a||t===b?t:R()<1/(1+Math.pow(10,(F.T[b].r-F.T[a].r)/500))?a:b;const z=score(R);s=w===a?z:[z[1],z[0]]}
    row.push({a,b,s,w});nx.push(w)}out.push(row);up=nx}return out}
 let fc=null;const fld=t=>{const k=t.d+'|'+t.r+'|'+t.n;if(!fc||fc.k!==k)fc=Object.assign(field(t.d,t.r,t.n),{k});return fc};
 const wins=t=>t.g.filter(g=>g[0]>g[1]).length,cur=()=>{const t=load().t,d=today();return t&&(t.d===d||t.on)?t:null};
 function status(){const t=cur();if(!t)return rkLoad().r==null?'place':'new';return t.on?'resume':t.end||'next'}
 const team=c=>({n:c.n,col:lgCol(c.hue)});
 function game(){const t=cur();if(!t||t.end)return null;const k=t.g.length,F=fld(t),o=F.T[F.top[k]],R=t.r+off(k,t.r,t.eng),L=Math.min(10,R/100),lv=Math.max(1,Math.floor(L)),up=R>1000?.5*(R-1000)/100:0;
  return{day:t.d,rd:k,eng:t.eng||null,name:NAMES[k],q:Q[k],opp:Object.assign(team(o),{off:5+up-low(k,t.r,t.eng),def:5+up-low(k,t.r,t.eng)}),ko:{r:R,lv,frac:R<1000?L-lv:0,boost:up,spd:clamp(3+.4*(t.r/100-1),3,5),rd:k}}}
 function begin(name,eng){const o=load(),s=status();if(s==='new'){const r=rkLoad().r;o.t={d:today(),r,n:String(name||'').slice(0,24),g:[],on:0,re:0,end:'',eng:eng==='new'?'new':''};o.tries[rkOfR(r)]++}else if(s!=='next')return null;o.t.on=1;o.t.re=0;save();return game()}
 function finish(me,op){const o=load(),t=o.t;if(!t||!t.on||!isFinite(me)||!isFinite(op)||me===op)return null;const d=today(),k=t.g.length,win=me>op,x=rkOfR(t.r);let ring=null;t.g.push([me,op]);t.on=0;
  if(!win)t.end='out';else if(k===4){t.end='won';o.ring[x]++;ring={k:x,n:o.ring[x],step:step(o.ring[x])}}else if(d!==t.d)t.end='late';
  o.best[x]=Math.max(o.best[x],wins(t));save();return{win,rd:k,end:t.end,ring}}
 const forfeit=()=>finish(0,20);   /* as in RANKED */
 function again(){const t=cur();if(!t||!t.on)return null;if(t.re>0){forfeit();return null}t.re=1;save();return game()}
 function view(){const t=cur();if(!t)return null;const F=fld(t),n=t.g.length,A=all(F,t.g);
  return{day:t.d,r:t.r,k:rkOfR(t.r),me:F.mine,done:n,teams:F.T.map((c,i)=>i===F.mine?{n:t.n,me:1}:team(c)),rounds:A.map((row,k)=>row.map(m=>k<n||t.end==='out'||t.end==='won'?m:k===n?{a:m.a,b:m.b,s:null,w:null}:{a:null,b:null,s:null,w:null}))}}
 const rings=()=>{const o=load();return o.ring.map((n,i)=>({n,step:step(n),tries:o.tries[i],best:o.best[i]}))};
 function take(q){const o=load();let ch=false;q.forEach((x,i)=>['ring','tries','best'].forEach((k,j)=>{if(num(x[j])&&x[j]>o[k][i]){o[k][i]=x[j];ch=true}}));if(ch)save();return ch}
 /* v6.24 (#658, Build): a game left in its first minute at 0-0 was not begun: the same round waits, and none of its two starts is used */
 function undo(){const t=load().t;if(!t||!t.on)return false;t.on=0;save();return true}
 /* what begin(name) would start now, nothing written (the page before game 1): {view, game} or null */
 function peek(name){if(status()!=='new')return null;const o=load(),was=o.t;o.t={d:today(),r:rkLoad().r,n:String(name||'').slice(0,24),g:[],on:0,re:0,end:'',eng:''};try{return{view:view(),game:game()}}finally{o.t=was}}
 return{status,begin,undo,peek,take,game,finish,forfeit,again,view,rings,step,NAMES,off,low,Q,reset:()=>{M=null;fc=null}}})();
