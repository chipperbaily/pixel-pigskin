/* ----- PIQ: HOW PIXEL'S MEN IN COVERAGE THINK (PIXEL IQ LOOP, Dec 31; the owner: 'recievers wid open is a problem. a fresh start is fine'). Logic only, no page, no dice.
   Every man asks four things, in this order, ten times a second, and they answer TOGETHER, so nobody is left over and no two take the same one:
   1. WHO IS MINE? In man coverage the call says so. In a zone they share out the receivers: who runs deep belongs to the deep men first, the others to the men underneath, each to the one whose place it is.
   2. WHO HELPS ME? A deep man behind me: I trail him from inside. One in the middle: I stay outside. Nobody: I stay over the top.
   3. IS HE A THREAT? My man blocks, or nobody comes to my place: then I help on the receiver who is most open, or step into the throw's way. The last man stays behind everybody.
   4. IS THE BALL THROWN? Then to the ball, or the angle on the man who catches it (p2.js airAim). A zone man sees it at once, a man with his back to the QB later.
   What makes him beatable: he sees a cut PIQ.see s late and turns like a man (PIQ.turn), a man in a zone doesn't leave his place (the leash), and a team-mate is a step late when he hands a man on.
   PIQ.on=0: the brain before (p2.js man cover, df.js zoneStep, rob.js). The field's width: FE (p1.js fieldW), the one number. ----- */
/* THE FIELD'S WIDTH (the owner, Dec 31: try 40 with routes made for it, 40 with smaller zones, about 45, and 53). FE (p1.js) = yards more on each side; the middle stays y 20.
   wideY: a place drawn for 40 yards on this field: the men by the ball stay, the outer ones move out with the sideline. fitPlay: a drawn play for this field; PIQ.split: on 40, the outer men line up farther in, so they have room to the sideline. */
const PIQ=(()=>{
const wideY=y=>{if(!FE)return y;const d=Math.abs(y-20);return d<=8?y:20+(y<20?-1:1)*(8+(d-8)*(12+FE)/12)};
const fitPlay=pl=>{if(!pl||pl.run||!FE&&!PIQ.split)return pl;const P=pl.p.map(s=>({...s,y:wideY(s.y)}));
 /* split (the owner, Dec 31, 2:36 PM: 'the receivers don't move'; Main's rule): on EVERY pass play the men outside come in, the widest about 3.5 yd, the slot about 1; men who stand together (a stack, a bunch) come in together */
 if(PIQ.split)for(const o of[-1,1]){const L=P.filter(s=>(s.y-20)*o>6).sort((a,b)=>(a.y-b.y)*o),C=[];for(const s of L){const c=C[C.length-1];c&&(s.y-c[c.length-1].y)*o<3?c.push(s):C.push([s])}
  for(const c of C){const d=(c[c.length-1].y-20)*o,m=Math.min((d-6)*.38,(c[0].y-20)*o-5);if(m>0)c.forEach(s=>s.y-=o*m)}}
 return{...pl,p:P}};
 const o={on:1,back:2,backV:4,front:.6,seeL:.4,move:1,learn:1,rec:1,face:1,cross:1,bite:1,vars:1,goal:1,rush:1,warn:1,fold:1,hf:7,sit:1,dn:3,side:1,sT:1.4,sM:2.6,gx:0,gi:.8,gl:.35,gt:36,eyesG:[.06,.12,.12,.06],split:0,small:0,see:.17,eyes:[.06,.25,.3,.12],turn:24,cush:3,close:2,deep:13,every:.1,lean:.9,leash:1.5,sink:7};
 const H=Math.hypot,sg=v=>v<0?-1:1;
 const seen=(r,p)=>{const h=r.iqh;return h&&h.p===p&&h.a[0]||[0,r.x,r.y,r.vx||0,r.vy||0]};
 /* where he will be in s seconds, as a man who sees him o.see late thinks */
 const at=(r,p,s)=>{const q=seen(r,p),k=s+(p.t-q[0]);return{x:q[1]+q[3]*k,y:clamp(q[2]+q[4]*k,.5-FE,39.5+FE),vx:q[3],vy:q[4]}};
 const st=(d,p)=>d.iq&&d.iq.p===p?d.iq:(d.iq={p,job:'',r:null});
 /* the cheapest way to give each receiver in L one man of M: cost(d,r) against leaving r alone at price(r) */
 function share(L,M,cost,price){let best=null,bc=1e9;const a=[],u=new Set(),C=L.map(r=>M.map(d=>cost(d,r))),P=L.map(price);
  const go=(i,c)=>{if(c>=bc)return;if(i===L.length){bc=c;best=a.slice();return}for(let j=0;j<M.length;j++)if(!u.has(j)){u.add(j);a[i]=j;go(i+1,c+C[i][j]);u.delete(j)}a[i]=-1;go(i+1,c+P[i])};go(0,0);return best||[]}
 /* at the snap: each zone belongs to the man who stands nearest to it, from one sideline to the other (some calls sent a man across the whole field to his place) */
 function deal(p){p.iqOk=1;for(const dp of[0,1]){const L=G.zone.filter(e=>(e[1].dep+(e[1].ch||0)>=15?1:0)===dp),Y=L.map(e=>e[1]).sort((a,b)=>a.y-b.y);L.slice().sort((a,b)=>a[0].y-b[0].y||a[0].x-b[0].x).forEach((e,i)=>e[1]=Y[i])}}
 /* THE KIND OF CALL, from what it is made of, so every scheme falls into one: ZERO = nobody deep, all man: they are on his hip, nobody stands over the top; TRAIL = man under two deep: from inside, so he is soft to the outside; HOT = the zone blitz: the men underneath sit on the quick throw, the open place is behind them; FOUR = four deep: the men underneath sink and leave the short one; else 0 */
 const kind=()=>{if(!o.face)return 0;const dp=G.zone.filter(e=>e[1].dep+(e[1].ch||0)>=15).length,mn=G.cover.length;return !dp&&mn>=3?'zero':dp===2&&mn>=4?'trail':dp>=4?'four':0};
 function think(p){if(!p.iqOk){p.iqH=G.iqH;if(G.def&&G.def.iqv)p.iqOk=1;{const V=G.def&&G.def.iqv;p.iqK=V&&V.k==='ROBBER'?0:V&&V.id==='fz'?'hot':kind()}p.iqB=hs('bite');if(!p.iqOk)deal(p)}const l=G.los,mid=20+BD(),R=G.recs.filter(r=>r.route!=='block'),man=[],zn=[];
  for(const[d,r]of G.cover){const s=st(d,p);if(r.route==='block'){s.job='wait';s.r=r}else{s.job='man';s.r=r;man.push(d)}}
  const own=new Set(man.map(d=>d.iq.r)),U=R.filter(r=>!own.has(r)),Z=G.zone.map(([d,z])=>{const s=st(d,p);s.z=z;if(o.small&&!z.sm){z.sm=1;z.w*=.65}s.dp=z.dep+(z.ch||0)>=15;return d}).filter(d=>!(p.ctn&&p.ctn.d===d));
  let hp0=null;{const h=p.iqH;if(h&&h.k==='man'){const i=Z.indexOf(h.d),r=G.recs[h.i];if(i>=0&&r&&r.route!=='block'&&r.x-l<26){Z.splice(i,1);const s=h.d.iq;s.job=s.dp||h.over?'over':'lane';s.r=r;s.two=null;hp0=r}}}
  /* the RAT and the ROBBER wait in the middle for whoever comes through it, right in front of him; the others share out the rest */
  {const V=G.def&&G.def.iqv,fz=V&&V.id==='fz',i=V&&(fz&&V.d||(V.k==='RAT'||V.k==='ROBBER'||V.id==='b1')&&p.t>.5)?Z.indexOf(V.d):-1;if(i>=0){let b=null,bs=0;for(const r of U.length>1||V.k==='ROBBER'||V.id==='b1'?R:[]){const q=at(r,p,.5),x=q.x-l;if(fz?x<-2||x>9||V.s*(q.y-mid)<2:x<3||x>17||Math.abs(q.y-mid)>9)continue;if(fz&&H(q.x-V.d.x,q.y-V.d.y)>5.5)continue;const c=10-(fz?0:Math.abs(q.y-mid)*.6)-H(q.x-V.d.x,q.y-V.d.y)*.5+(Math.abs(q.vy)>4?3:0)+(V.r===r?2:0);if(c>bs){bs=c;b=r}}if(fz){Z.splice(i,1);const s=V.d.iq;s.two=null;s.rat=b?1:0;s.r=b;s.job=b?'lane':'spot';if(b)hp0=hp0||b}else if(b&&b!==hp0){Z.splice(i,1);V.r=b;const s=V.d.iq;s.job='lane';s.r=b;s.two=null;s.rat=1;hp0=hp0||b}}}
  const was=new Map(Z.map(d=>[d,d.iq.r]));for(const d of Z){d.iq.rat=0;d.iq.job='';d.iq.r=null;d.iq.two=null}
  const F=new Map(U.map(r=>[r,at(r,p,.5)])),dt=r=>{const q=F.get(r);return q.x+Math.max(0,q.vx)*.4-l>o.deep+2||q.x-l>o.deep-3&&q.vx>4},gl=gz();
  const D=Z.filter(d=>d.iq.dp),N=Z.filter(d=>!d.iq.dp);
  /* 1a. who runs deep belongs to the deep men. More of them than deep men: the one nearest has two, he stays between them and over both. That is where a call is soft: not a man forgotten, but one man for two */
  let T=U.filter(dt);const give=(L,M,cost,price,job)=>{const a=share(L,M,cost,price),left=[];L.forEach((r,i)=>{const j=a[i];if(j==null||j<0){left.push(r);return}const s=M[j].iq;s.job=job;s.r=r});return left};
  const cd=(d,r)=>{const q=F.get(r);return Math.abs(q.y-d.y)+.5*Math.abs(q.y-d.iq.z.y)+Math.max(0,q.x-d.x-1)*1.5-(was.get(d)===r?4:0)};
  T=give(T,D,cd,()=>40,'deep');
  T=T.filter(r=>{let b=null,bc=20;for(const d of D)if(!d.iq.two&&d.iq.job==='deep'){const c=cd(d,r);if(c<bc){bc=c;b=d}}if(b){b.iq.two=r;return false}return true});
  if(!D.length){T=give(T,N,cd,()=>14,'carry')}
  /* 1b. the others: the men underneath, each near his place and no deeper than it goes; a deep man who has nobody comes up for one who is near him */
  let fr=D.filter(d=>!d.iq.r).length,lt=0;if(gl||p.t>1.2&&U.every(r=>dt(r)||F.get(r).vx<3)){fr=2;lt=4}if(p.iqK==='hot'&&p.t>.8&&fr){/* the zone blitz has few men underneath: a deep man who has nobody comes up early */fr=2;lt=5}   /* late, and nobody is left who runs deep alone: then he is free to come up too */   /* the last free deep man doesn't come up for a short one */
  const cu=(d,r)=>{const q=F.get(r),h=was.get(d)===r?2.5:0,w=H(q.x-d.x,q.y-d.y);const dp=l+d.iq.z.dep;return o.small&&Math.abs(q.y-d.iq.z.y)>d.iq.z.w+(d.iq.dp?1:0)||!d.iq.dp&&q.x>dp+(o.small?4:p.iqK==='hot'?6:o.sink)||d.iq.dp&&fr<2&&q.x<l+9?99:d.iq.dp?6-lt+.8*w+Math.max(0,d.x-q.x-7)*1.5-h:.7*Math.abs(q.y-d.iq.z.y)+.6*w-h+(p.iqK==='hot'&&q.x<l+3.5?o.hf:0)};
  T=give(U.filter(r=>!dt(r)).concat(T),Z.filter(d=>!d.iq.r),cu,r=>F.get(r).x<l+(p.iqK==='hot'?3.5:.5)?9:19,'under');for(const d of D)if(d.iq.job==='under')d.iq.job='come';
  /* 3. who has nobody helps: a man underneath steps into the way of a throw to the most open one, a deep man stays the last one, over the most dangerous */
  const hp=new Set(hp0?[hp0]:[]),gap=r=>{let b=99;for(const d of G.defs)if(!G.rush.includes(d))b=Math.min(b,H(d.x-r.x,d.y-r.y));return b};
  for(const d of N)if(!d.iq.r){let b=null,bs=-1e9;for(const r of R){const q=at(r,p,.5);if(q.x<l+3||hp.has(r))continue;const w=H(q.x-d.x,q.y-d.y);if(w>(o.small?8:14))continue;const s=gap(r)*1.2+Math.min(12,q.x-l)*.3-w*.5+(was.get(d)===r?1.5:0);if(s>bs){bs=s;b=r}}if(b){hp.add(b);d.iq.job='lane';d.iq.r=b}else d.iq.job='spot'}
  for(const d of D)if(!d.iq.r){let b=null,bs=-1e9;for(const r of R){const q=at(r,p,.5);const s=(q.x-l)-.6*Math.abs(q.y-d.iq.z.y)+.8*Math.min(8,gap(r))+(was.get(d)===r?1.5:0);if(s>bs){bs=s;b=r}}d.iq.job='last';d.iq.r=b}
  p.iqD=D.length;p.iqMid=mid;answer(p)}
 /* NEAR THE GOAL (the owner, Dec 31, 3:25 PM: 'shouldn't there at least be something for red zone/goal line ... or variations of the existing?'). 11 yd or less: the end line helps, nobody has to guard what is behind it, so every call plays closer by itself:
    a man in MAN coverage stands inside, between his receiver and the QB: the slant is hard, the back corner is open; the deep men come up and take a receiver; underneath the call still says where they stand (#753, df.js zGoal). PIQ.goal 0 = as in the middle of the field */
 const gz=()=>o.goal&&100-G.los<=11;
 const run=(d,x,y,sp,dt,a)=>{steer(d,Math.min(DF_IN,x),clamp(y,.5-FE,39.5+FE),sp,a||o.turn,dt);mv(d,dt)};
 /* over the top of him: he holds his ground until the receiver is a cushion away, then runs with him and lets him come closer */
 function over(d,s,r,p,sp,dt,li){const q=at(r,p,0),l=G.los,hk=p.iqH&&p.iqH.k,fr=s.job==='man'?o.front*Math.max(0,dReact()-1):0;
  if(gz()){const m=s.job==='man',sd=sg(q.y-p.iqMid);run(d,q.x+q.vx*o.gl+(m?o.gx:.4),q.y+q.vy*o.gl-(m?sd*o.gi:0),sp,dt,o.gt);return}
  /* he waits for the short one: under him, on his hip, and nobody is over the top of this man until he has run past */
  if((hk==='short'&&q.x-l<18||p.iqK==='zero'&&q.x-l<9&&!fr)&&(s.job==='man'||d.cl==='T')){run(d,q.x+(q.vx>3?(p.iqK==='zero'?.2:-.9)+q.vx/6:-.2),q.y+(Math.abs(q.vy)>3?0:li*.4)+q.vy/6,sp,dt);return}
  if(hk==='deep'&&q.vx>3){run(d,Math.max(d.x,q.x+3+q.vx/6),q.y+q.vy/6,sp,dt);return}
  if(q.vx>3){if(s.c==null||s.cr!==r){s.c=hk==='short'?1:o.cush;s.cr=r}const g=d.x-q.x;if(g>1){if(g<=s.c+q.vx/6+.3)s.c=Math.max(1.1+fr,s.c-o.close*dt);run(d,Math.max(q.x+1.1,Math.max(d.x,q.x+s.c+q.vx/6)),q.y+li+q.vy/6,sp,dt);return}
   run(d,q.x+1+fr+q.vx/6,q.y+li+q.vy/6,sp,dt);return}
  run(d,q.x+q.vx/6+(q.vx<-1?-.3:.7+fr*.5),q.y+(Math.abs(q.vy)>3?0:li*.5)+q.vy/5,sp,dt)}
 function move(d,p,dt){const s=d.iq,l=G.los,sp=d.spd,r=s.r;if(!s)return;
  if(p.t<d.delay){if(o.back&&!gz()&&(s.job==='man'||o.back>1&&s.dp)){d.vx=o.backV;d.vy=0}else{d.vx*=.8;d.vy*=.8}mv(d,dt);return}   /* he backs up at the snap, or a GO runs by him */
  const mid=p.iqMid,z=s.z;
  /* A DOUBLE MOVE: the man who plays him may fall for the first move and drive on it for a moment (d.iqb), you see him jump. Half the time; nearly always when they sit on the short one, hardly ever when they expect the deep one */
  if(o.bite&&(s.job==='man'||s.job==='deep')&&DM_T.has(r.route)){let b=d.iqb&&d.iqb.p===p?d.iqb:null;if(!b&&r.pi>=2&&r.path.length>1){b=d.iqb={p,u:0};const hk=p.iqH&&p.iqH.k;if(H(d.x-r.x,d.y-r.y)<7&&p.iqB<(hk==='short'?.9:hk==='deep'?.15:.5)){const e=r.path[0],a=r.path[1],ux=a.x-e.x,uy=a.y-e.y,n=H(ux,uy)||1;b.u=p.t+.3;b.x=a.x+ux/n;b.y=a.y+uy/n}}
   if(b&&p.t<b.u){run(d,b.x,b.y,sp,dt,40);return}}
  if(s.job==='man'){const side=sg(r.y-mid);
   /* 2. who helps me: two deep = I trail him from inside; one = he is in the middle, I stay outside; none = I stay over him, inside */
   if(p.iqD>=2&&d.x<r.x+4&&r.x>l+2){const q=at(r,p,0);run(d,q.x+(q.vx>3?-.5+q.vx/6:.4),q.y-side*(p.iqK==='trail'?1.5:.7)+q.vy/6,sp,dt);return}
   over(d,s,r,p,sp,dt,(p.iqD===1?1:-1)*side*o.lean);return}
  if(s.job==='wait'){run(d,Math.max(l+2,d.x0),d.y,sp,dt);return}
  if(s.job==='deep'&&s.two){const a=at(r,p,0),b=at(s.two,p,0),x=Math.max(a.x+a.vx/6,b.x+b.vx/6)+2.2;run(d,a.vx>3||b.vx>3?Math.max(d.x-.5,x):x,(a.y+b.y)/2,sp,dt);return}
  if(s.job==='deep'||s.job==='come'){over(d,s,r,p,sp,dt,0);return}
  /* the second man on your favorite waits where the ball would come down if you threw it to him now, not beside him: only a man who stands there gets to it */
  if(o.sit&&(s.job==='over'||s.job==='lane')&&p.iqH&&p.iqH.k==='man'&&p.iqH.d===d&&r){if(!(p.t<s.lt)){s.lt=p.t+o.every;try{s.lp=leadPoint(r)}catch(e){s.lp=null}}const L=s.lp;if(L){run(d,clamp(L.x,l+1.5,109),L.y,sp*o.sit,dt,30);return}}
  if(s.job==='over'){const q=at(r,p,0);run(d,q.vx>3?Math.max(d.x-.3,q.x+2+q.vx/6):Math.max(l+9,q.x+2),q.y+q.vy/6,sp,dt);return}
  if(s.job==='carry'){const q=at(r,p,0);run(d,q.x-.6+q.vx/6,q.y+q.vy/6,sp,dt);return}
  if(s.job==='last'){let m=l+10;for(const e of G.recs)if(e.route!=='block'&&Math.abs(e.y-z.y)<z.w+7)m=Math.max(m,at(e,p,.2).x+(e.vx>3?5:4)-(p.iqH&&p.iqH.k==='short'?3:0));const q=r?at(r,p,0):null;run(d,Math.min(m,dfDeep(2),l+Math.max(z.dep+4,q?q.x-l+4:0)),q?z.y*.5+q.y*.5:z.y,sp*(m<d.x?.6:1),dt);return}
  const h0=zHold(),hk=p.iqH&&p.iqH.k||(p.iqK==='hot'?'short':0),zd=hk==='short'?Math.max(3,z.dep-2):hk==='deep'?z.dep+3:p.iqK==='four'?z.dep+2.5:z.dep,dep=h0<0?Math.min(zd,-h0):h0?Math.max(zd,h0):zd;
  if(s.job==='under'){const q=at(r,p,0),w=z.w+(o.small?0:o.leash)+(hk==='short'?3:0),y=clamp(q.y+q.vy/6,z.y-w,z.y+w);
   /* he stays between his man and the marker: in front of nobody who is short, right on one who is at his depth */
   const g=hk==='short'?.3:p.iqK==='four'&&q.x-l<7?4.5:q.x-l<4?(Math.abs(q.vy)>3?3:2):q.vx>3?.6:.9;run(d,Math.min(l+dep+4,Math.max(l+2.5,q.x+g+q.vx/6)),y,sp,dt);return}
  if(s.job==='lane'){const cr=o.cross&&Math.abs(seen(r,p)[4])>4&&r.x>l+7,q=at(r,p,cr?.4:.1),b=G.qb,   /* a man who runs across: he goes to meet him, not after him */ux=q.x-b.x,uy=q.y-b.y,n=H(ux,uy)||1,pin=p.iqH&&p.iqH.d===d||s.rat&&G.def.iqv,k=pin||cr?1.1:clamp(3+Math.max(0,q.x-l-dep-4),2,99),w=pin?40:z.w+o.leash+3;run(d,clamp(q.x-ux/n*k,l+(pin?1.5:Math.min(dep,5)),l+dep+(pin?14:cr?9:6)),clamp(q.y-uy/n*k,z.y-w,z.y+w),sp,dt);return}
  run(d,Math.min(l+dep,dfDeep(2)),z.y,sp*(G.def.iqv&&G.def.iqv.id==='fz'&&G.def.iqv.d===d?1.1:.8),dt)}
 /* 4. when he sees the throw: at once when it goes to the man he plays; a man in man coverage has his back to the QB; one who is busy with somebody else later, and later still with his back turned */
 const eyes=(d,p,mn)=>{const s=d.iq,r=p.it;if(d.iqE&&d.iqE.p===p)return d.iqE.v;const E=gz()?o.eyesG:o.eyes;const v=mn?E[1]:(s&&s.r===r||s&&s.two===r?E[0]:s&&(s.job==='deep'||s.job==='under'||s.job==='come')?E[2]:E[3])+(d.vx>4?E[3]:0);d.iqE={p,v};return v};
 /* one step for every man in coverage; true = the new brain has moved them */
 o.go=(p,q,dt)=>{if(!o.on||p.dr||G.fake||G.dfo)return false;
  for(const r of G.recs){const h=r.iqh&&r.iqh.p===p?r.iqh:(r.iqh={p,a:[]});h.a.push([p.t,r.x,r.y,r.vx||0,r.vy||0]);const T=p.t-o.see*(1+(dReact()-1)*o.seeL);while(h.a.length>1&&h.a[1][0]<=T)h.a.shift()}
  if(p.phase==='back'||!p.iqN){if(!(p.t<p.iqN)){p.iqN=p.t+o.every;think(p)}}
  const ctn=p.phase==='back'&&containMan(p,q);
  for(const L of[G.cover,G.zone])for(const e of L){const d=e[0],mn=L===G.cover;
   if(p.fz&&p.fz.has(d)&&p.t<p.fzT*(mn?PA_MAN:1)){paStep(d,dt);continue}
   if(d===ctn){const s=sg(q.y-p.iqMid);run(d,Math.max(G.los+1,q.x+1),q.y+s*3,d.spd,dt,36);continue}
   if(p.phase==='air'&&p.t-p.tt>=eyes(d,p,mn)*(mn?dReact():1)){const s=d.spd/COV_K,a=airAim(d,p,s);steer(d,a[0],a[1],s,36,dt);mv(d,dt);continue}
   if(!d.iq||d.iq.p!==p){think(p)}
   move(d,p,dt)}
  return true};
 /* THE RECEIVER WHOSE ROUTE IS DONE. Before, he stood where the route ended, covered or not, and the play was dead. Now, while the QB still has the ball:
    he has room: he stands and shows himself. A man is on him: he looks round (every .35 s), and goes to where the room is, at most a few yards: into the hole of a zone, away from the man who has him, back toward the QB rather than away from him.
    A back in the flat with a man on him turns up the sideline. Never out of bounds, never onto a team-mate, and he stays with what he chose until he is there. */
 o.recv=(r,dt)=>{const p=G.play;if(!o.on||!o.rec||!p||p.phase!=='back'||G.dfo||penOn()||r.cont||!r.path||!r.path.length||r.pi<r.path.length)return false;
  if(r.iqr!==p){r.iqr=p;r.iqw=.12;r.iqn=0;r.sit=null}
  r.iqw-=dt;if(r.iqw>0)return true;r.iqw=.35;const l=G.los,D=G.defs.filter(d=>!G.rush.includes(d)),q=G.qb,rm=(x,y,t)=>{let b=9;for(const d of D)b=Math.min(b,H(d.x+d.vx*t-x,d.y+d.vy*t-y));return b};
  if(rm(r.x,r.y,.3)>=3.4)return true;
  if((r.route==='flat'||r.k==='RB')&&!r.iqn&&r.x<l+6){r.iqn=1;const s=sg(r.y-(20+BD())),y=clamp(r.y+s*1,2.5-FE,37.5+FE);r.path.push({x:l+5.5,y});return true}
  let b=null,bs=rm(r.x,r.y,.35)*1+.8;const lo=r.route==='flat'||r.k==='RB'?1:Math.min(r.x,l+3)-l;
  for(let a=0;a<16;a++)for(const n of[3,5.5]){const ux=Math.cos(a*Math.PI/8),uy=Math.sin(a*Math.PI/8),x=r.x+ux*n,y=r.y+uy*n;if(y<2.5-FE||y>37.5+FE||x<l+lo||x>RT_IN-1)continue;
   let c=99;for(const e of G.recs)if(e!==r&&e.route!=='block'){const g=e.path&&e.path[Math.min(e.pi,e.path.length-1)]||e;c=Math.min(c,H(e.x+e.vx*.4-x,e.y+e.vy*.4-y),H(g.x-x,g.y-y)+2)}if(c<5)continue;
   /* room at the end, and room on the way: who starts nearer to it than he does takes it away */
   let w=9;for(const d of D)w=Math.min(w,H(d.x+d.vx*.25-x,d.y+d.vy*.25-y)-n*.75);const s=w+n*.35-(x-r.x)*.12-Math.abs(H(x-q.x,y-q.y)-12)*.02;if(s>bs){bs=s;b=[x,y]}}
  if(b)r.path.push({x:b[0],y:b[1]});return true};
 /* BEFORE THE SNAP: each man moves in his own time (drawn from a hash of the play's own number, no dice). What it can mean:
    HIDDEN, and he waits too long: more than half of the disguised calls slide into their real places late, one man after the other. Who waits and looks sees the truth; the rest stay hidden until the snap.
    A LINEBACKER walks up to the line and back again (he doesn't come), or one who really comes stands back and creeps up late.
    Everybody else takes a small step now and then. Not online, not for my own defense, not in the guided drive. */
 /* WHAT THE DEFENSE HAS LEARNED: only from the last throws, only shown by where the men stand and walk before the snap; nobody gets faster or sees sooner. Every one of them opens something else.
    SHORT, 5 of the last 6 under 9 yd: the corners stand tight, the men underneath and the deep men come closer. What it costs: the throw over them.
    DEEP, 3 of the last 6 for 14 yd or more: the deep men and the corners back up. What it costs: the short throw.
    MAN, 3 of the last 5 to the same receiver, or the same play to the same man again: one man leaves his place and stands in front of him (or over him when he is thrown deep). What it costs: the place he left.
    Not on every down (.75), so he has to look. */
 const okL=()=>o.on&&o.learn&&G&&!penOn()&&!G.dfo&&!G.tut&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&!G.pat;
 o.saw=(L,r)=>{const p0=G.play;if(p0){let m=99;for(const d of G.defs)if(!G.rush.includes(d)&&r)m=Math.min(m,H(d.x-r.x,d.y-r.y));p0.iqT={room:m,run:r?r.vx:0}}if(!okL()||G.poss==='opp')return;const a=G.iqM||(G.iqM=[]),pl=G.plUsed;a.push({k:r?plSlot(r):-1,d:L.x-G.los,n:pl&&pl.name||''});while(a.length>6)a.shift()};
 o.habit=()=>{if(!okL())return null;const a=G.iqM||[],n=a.length;if(n<3)return null;
  const c={};for(const e of a.slice(-5))if(e.k>1)c[e.k]=(c[e.k]||0)+1;let b=null;for(const k in c)if(c[k]>=3&&(!b||c[k]>c[b]))b=k;
  if(b){const i=G.recs.findIndex(r=>plSlot(r)===+b);if(i>=0&&G.recs[i].route!=='block'){const L=a.filter(e=>e.k===+b),dp=L.reduce((s,e)=>s+e.d,0)/L.length;return{k:'man',i,over:dp>=14,n:c[b]}}}
  if(a.filter(e=>e.d<9).length>=5)return{k:'short'};if(a.filter(e=>e.d>=14).length>=o.dn)return{k:'deep'};return null};
 /* THE QUICK WORD: why the ball fell, or why the big one was there, from what the man himself was doing. {t, x, y, d} or null = nothing sure to say */
 o.word=(kind,c)=>{const p=G.play,L=p&&p.land;if(kind==='sack'){if(!o.on||!o.rush||!p||!p.tS||!p.sk||G.dfo)return null;const h=p.hot,w=[{t:h?h.d===p.sk?'THE BLITZ GOT THERE':'THROW SOONER AGAINST A BLITZ':p.t>p.T?'YOU HELD IT TOO LONG':'HE BEAT HIS BLOCKER',x:p.sk.x,y:p.sk.y,d:p.sk}],r=p.ctr;if(h&&r)w.push({t:'HE WAS THE ANSWER',x:r.x,y:r.y,d:r});return w}if(!o.on||!L||p.away||G.dfo||!p.iqT)return null;const r=p.it,l=G.los,T=p.iqT;let d=p.wby,b=99;if(!d)for(const e of G.defs){const q=H(e.x-L.x,e.y-L.y);if(q<b){b=q;d=e}}
  const s=d&&d.iq&&d.iq.p===p?d.iq:null,at0=d?H(d.x-L.x,d.y-L.y):99,say=(t,e)=>({t,x:(e||L).x,y:(e||L).y,d:e||null});
  if(kind==='catch'){if(L.x-l<9||c<2.6)return null;const h=p.iqH&&p.iqH.k;if(h==='short')return say('THEY SAT ON THE SHORT ONE');const two=G.defs.find(e=>e.iq&&e.iq.p===p&&e.iq.two&&(e.iq.two===r||e.iq.r===r));if(two)return say('ONE MAN, TWO RECEIVERS',two);const own=G.cover.find(e=>e[1]===r);if(own&&own[0].iqb&&own[0].iqb.p===p&&own[0].iqb.u)return say('FELL FOR THE FAKE',own[0]);if(own)return say(own[0].x<L.x-1.5?'RAN PAST HIM':'LOST HIM ON THE CUT',own[0]);return say('BETWEEN THE ZONES')}
  if(p.why==='DROPPED')return say('HE DROPPED IT',r);if(p.why==='OUT OF BOUNDS')return say('OUT OF BOUNDS');if(r&&H(r.x-L.x,r.y-L.y)>2.2&&at0>1.5)return say(L.x>r.x+2?'TOO FAR':L.x<r.x-2?'TOO SHORT':'OFF THE MARK');if(!s||at0>2.6)return null;
  {const V=G.def&&G.def.iqv;if(V&&V.d&&V.d===d&&V.k!=='CLOUD'&&V.k!=='HALF')return say({RAT:'THE RAT SAT THERE',TAMPA:'HE RAN UP THE MIDDLE',ROBBER:'THE ROBBER WAITED',FAKE:'HE ONLY FAKED IT',FIRE:'A LINEMAN DROPPED IN',SAFETY:'A LINEMAN DROPPED IN'}[V.k],d)}{const h=p.iqH;if(h&&h.d&&r===G.recs[h.i]&&H(h.d.x-L.x,h.d.y-L.y)<3)return say('HE WAITED FOR YOUR MAN',h.d)}if(p.iqH&&p.iqH.k==='short'&&L.x-l<10)return say('THEY SAT ON IT',d);if(p.iqH&&p.iqH.k==='deep'&&L.x-l>=14)return say('THEY BACKED UP FOR IT',d);
  if(T.room>=3&&r&&s.r===r)return say('HE GOT THERE IN TIME',d);if(s.job==='lane')return say('HE STOOD IN THE WAY',d);if(s.job==='last'||s.job==='deep'&&d.x>L.x+.5)return say('DEEP HELP',d);if(s.r!==r&&s.two!==r)return say('SOMEBODY ELSE\'S MAN',d);return T.room<1.8?say('COVERED',d):say('HE CLOSED ON IT',d)};
 /* THE CHASE (the owner, Dec 31, 3:50 PM, on PLAYER IQ LOOP's clip: 'much smarter to use the sideline and right angles. pass this on to pixel iq'). A man who is no faster than the runner ran beside him. Now he looks where the runner will be: straight on, and when he heads for the sideline and is there within PIQ.sT s, up along it, because there he has to turn. The chaser goes to the first place where he can meet him. Without one: as before. PIQ.side 0 = off */
 o.chase=(d,r,sp)=>{if(!o.on||!o.side||G.dfo||penOn()||!G.play||G.play.phase!=='run'||G.play.type==='run')return null;const rs=H(r.vx,r.vy);if(rs<4)return null;
  const e=r.vy<0?1.4-FE:38.6+FE,ts=Math.abs(r.vy)>1.5?(e-r.y)/r.vy:99,turn=ts>=0&&ts<o.sT;let b=null;
  for(let t=.1;t<=o.sM;t+=.1){const u=turn&&t>ts,x=u?r.x+r.vx*ts+rs*(t-ts):r.x+r.vx*t,y=u?e:clamp(r.y+r.vy*t,1-FE,39+FE);if(x>109)break;if(H(x-d.x,y-d.y)<=sp*t+.6){b=[x,y];break}}
  return b};
 /* THE BLITZ MAKES SENSE (the owner, Dec 31, 4:15 PM: 'make sure the blitzes don't just make you get sacked without understanding ... some hint ... don't want it to just feel like you get randomly sacked'). PIQ.rush 0 = the dice as before.
    A blitz: the man who blitzes is the one who comes free, always at about the same time: five against five blockers .87 of the usual time, more rushers than blockers .75, a back who stays in 1.05, never under 1.6 s. Nobody else is there before him.
    No blitz: the usual time on average, but half as wide apart. p.tS = when he will be there, the bar over the QB shows just that. No dice are added or taken away. */
 const TRAV=.62;
 o.rushFix=p=>{p.shw=o.on&&o.rush?o.shows().filter(d=>!G.rush.includes(d)):[];p.hot=null;p.tS=0;p.ctr=null;if(!o.on||!o.rush||!p.rs||!p.rs.length||p.dr||p.qp||G.dfo||penOn())return;const R=p.rs,M=p.T/(p.Tz||1),q=G.qb,nb=R.filter(r=>!G.dl.includes(r.d));
  if(!nb.length&&R.length<6){const f=Math.min(...R.map(r=>r.b?r.tb+TRAV:9)),A=clamp(M+(f-M)*.5,M*.82,M*1.5);for(const r of R)if(r.b)r.tb+=A-f;p.tS=A;return}
  const n=R.length,bl=5+(p.pbl||[]).filter(e=>e.route==='block').length,A=Math.max(1.6,M*(n>bl?.75:n<bl?1.05:n>=6?.78:.87)),V=G.def&&G.def.iqv,s=V&&V.id==='fz'?V.s:0;
  const h=(nb.length?nb:R).slice().sort((a,b)=>(a.b?1:0)-(b.b?1:0)||(s?s*(b.d.y-a.d.y):Math.abs(b.d.y-20)-Math.abs(a.d.y-20)))[0];
  const free=r=>H(r.d.x-q.x+1.5,r.d.y-q.y)/Math.max(r.d.spd,1);
  for(const r of R){const T=r===h?A:A+.35;const v=r.b?clamp(H(r.b.bx-q.x,r.b.by-q.y)/8.5,.12,TRAV):0;   /* a back who blocks stands right by the QB: from him the way is short */
   if(r.b)r.tb=r===h?Math.max(r.ta+.1,T-v):Math.max(r.tb,T-v);else r.d.qsh=Math.max(0,Math.min(.35,T-free(r)-.3))}p.hot=h;p.tS=A};
 /* how fast the free man runs, so that he is there at p.tS, and nobody else before him */
 o.pace=(p,r,d,q,sp)=>{if(!p.hot)return sp;const h=p.hot.d===d,w=H(d.x-q.x,d.y-q.y)-.7,T=(h?p.tS:p.tS+.35)-p.t;return clamp(w/Math.max(.05,T),1.2,h?14:sp)};
 o.bar=p=>p.tS?Math.pow(clamp(p.t/p.tS,0,1),1.3):p.k;
 /* who shows the blitz: a linebacker or back right at the line, who may come, or only fake it */
 o.shows=()=>{const l=G.los;return G.defs.filter(d=>d.k!=='DL'&&d.x-l<3.3&&Math.abs(d.y-20-BD())<11&&!G.recs.some(r=>Math.abs(r.y-d.y)<2.2&&r.x>l-3))};
 /* the answer to the blitz: who will have room in half a second and is not far; not in the trap of FIRE ZONE */
 const answer=p=>{if(!p.hot||p.t<.4||p.phase!=='back')return;const l=G.los,V=G.def&&G.def.iqv,D=G.defs.filter(d=>!G.rush.includes(d));let b=null,bs=-9;for(const r of G.recs){if(r.route==='block')continue;const X=r.x+(r.vx||0)*.45,Y=r.y+(r.vy||0)*.45,x=X-l;let m=6;for(const d of D)m=Math.min(m,H(d.x+d.vx*.35-X,d.y+d.vy*.35-Y));
   const s=m+Math.min(12,Math.max(-2,x))*.14-Math.max(0,x-15)*.4-(V&&V.id==='fz'&&V.s*(Y-20)>3?1.2:0)+(p.ctr===r?1:0);if(s>bs){bs=s;b=r}}p.ctr=b;p.ctrM=bs};
 /* THE VERSIONS OF A CALL (the owner, Dec 31, 2:10 PM: 'variations like cover 2 rat ... worked into cover 2'). Each does ONE thing: it closes the hole the call has and opens another. Half the time the plain call; which one and to which side: a hash, no dice.
    COVER 2: RAT = one deep man comes down into the short middle, the other goes to the deep middle, the corner behind him sinks; open: deep on the far side. TAMPA = the middle linebacker runs deep up the middle; open: the short middle.
    COVER 1: ROBBER = the deep man sits down at 10 yd and waits for who crosses; open: deep, one on one. COVER 3: CLOUD = one corner stays short, the safety takes the deep part behind him; open: the deep middle and the seam.
    COVER 4: HALF = one side plays COVER 2. 0 BLITZ: FAKE = two who show it drop into the quick throws.
    FIRE ZONE always: two come from one side and a lineman drops right behind them, where the quick throw goes. */
 const VER={c2:['RAT','TAMPA'],c1:['ROBBER'],c3:['CLOUD'],c4:['HALF'],c0:['FAKE'],b1:['FAKE'],fz:['','SAFETY']};
 /* THE FIFTEEN CALLS ARE SEVEN (the owner, Dec 31, 4:15 PM: 'yes for defense fold'): COVER 1, 2, 3, 4, 2-MAN, FIRE ZONE, 0 BLITZ. The computer still picks from the old fifteen, so each comes as often and in the same moments as before, but it plays and is called as a version of its card. Alike ones are gone: UNDER is COVER 3, 2-MAN RAT is 2-MAN, COVER 6 is COVER 4 (HALF). PIQ.fold 0 = fifteen names */
 const FOLD={c6:['c4','HALF'],under:['c3'],'2mrat':['c2m'],drop8:['c3','DROP 8'],pv:['c4','PREVENT'],bear:['c0','BEAR'],gl62:['c0','GOAL LINE'],b1:['c1','BLITZ'],six:['c0','SIX COME']};
 const as=(id,card,k)=>{const b=dfScheme(id),v=Object.create(b);v.name=dfScheme(card).name+' ('+k+')';v.card=card;return v};
 o.cardOf=n=>{if(!o.on||!o.fold)return n;for(const id in FOLD){const b=dfScheme(id);if(b&&b.name===n)return dfScheme(FOLD[id][0]).name}return n};
 o.version=d=>{if(!o.on||!o.vars||!d||!G||penOn()||G.dfo||dfQuiz()||!DEF_VAR.c2)return null;const F=o.fold&&FOLD[d.id];
  if(F){if(d.id==='b1'){const f=o.vforce==='FAKE'||o.vforce==null&&hs('ver')>=.5||o.vforce===1&&hs('ver')>=.5,v=as('b1','c1',f?'BLITZ, FAKE':'BLITZ');if(f)v.iqv={k:'FAKE',id:'b1',s:1};return v}if(F[1]&&F[1]!=='HALF')return as(d.id,F[0],F[1]);d=dfScheme(F[0]);if(F[1]==='HALF'){const v=Object.create(d);v.iqv={k:'HALF',id:'c4',s:hs('vs')<.5?-1:1};v.card='c4';v.name=d.name+' (HALF)';return v}}
  /* called by its card: in PRACTICE, or where it belongs, the folded ones come up too */
  if(o.fold&&typeof o.vforce!=='string'&&o.vforce!==0){const tr=!!G.trn,w=hs('fold'),g=100-G.los,X=d.id==='c1'?tr&&['b1',.3]:d.id==='c3'?(tr||G.down>=3&&G.fd-G.los>=7)&&['drop8',.25]:d.id==='c0'?g<=3||tr&&g<=10?['gl62',.5]:tr&&['bear',.2]:null;if(X&&w<X[1])return o.version(dfScheme(X[0]))}
  const L=VER[d.id];if(!L)return F?d:null;const u=hs('ver');if(L[0]!==''&&(o.vforce==null?u<.5:!o.vforce))return d.id==='b1'&&o.vforce==null?null:d;if(d.id==='fz'&&o.vforce===0){const v=Object.create(d);v.iqv={k:'FIRE',id:'fz',sb:0,s:hs('vs')<.5?-1:1};v.card='fz';return v}
  const k=L[o.vforce!=null&&o.vforce!==1?Math.max(0,L.indexOf(o.vforce)):Math.floor(hs('vk')*L.length)],v=Object.create(d);v.iqv={k:k||'FIRE',id:d.id,sb:d.id==='fz'&&k?1:0,s:hs('vs')<.5?-1:1};v.card=d.id;if(k)v.name=d.name+' ('+k+')';return v};
 o.vary=()=>{const D=G&&G.def,V=D&&D.iqv;if(!V||!o.on)return;const s=V.s,Z=G.zone,by=20,ed=x=>by+s*x,dz=Z.filter(e=>e[1].dep>=15).sort((a,b)=>s*(b[1].y-a[1].y)),uz=Z.filter(e=>e[1].dep<15).sort((a,b)=>s*(b[1].y-a[1].y)),k=1+FE/20;V.d=null;
  const set=(e,dep,y,w)=>{if(e){e[1].dep=dep;e[1].y=y;e[1].w=w;e[1].ch=0}},mid=uz.slice().sort((a,b)=>Math.abs(a[1].y-by)-Math.abs(b[1].y-by))[0];
  const drop=(from,dep,y,w)=>{const c=G.rush.filter(from);if(!c.length)return null;c.sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));const d=c[0];G.rush.splice(G.rush.indexOf(d),1);Z.push([d,{dep,y,w}]);return d};
  if(V.id==='c2'&&dz.length===2){if(V.k==='RAT'){V.d=dz[0][0];set(dz[0],10,by+s*2,8*k);set(dz[1],20,by-s*5,11*k);set(uz[uz.length-1],7,ed(-13)-s*FE,7*k);set(uz[0],17,ed(13)+s*FE,8*k);set(uz[1],5,ed(13)+s*FE,6*k);if(mid&&mid!==uz[0]&&mid!==uz[1])set(mid,9,ed(8),6*k)}else{V.d=mid&&mid[0];set(mid,18,by,7*k)}}
  else if(V.id==='c1'&&dz.length===1){V.d=dz[0][0];set(dz[0],10,by,10*k)}
  else if(V.id==='c3'&&dz.length===3){V.d=dz[0][0];set(dz[0],5,ed(14)+s*FE,6*k);set(dz[1],19,ed(10),10*k);set(dz[2],19,ed(-9),10*k);set(uz[0],9,ed(5),6*k)}
  else if(V.id==='c4'&&dz.length===4){V.d=dz[0][0];set(dz[0],5,ed(14)+s*FE,6*k);set(dz[1],19,ed(10),10*k)}
  /* COVER 1 BLITZ, FAKE: the linebacker stands at the line as if he came, and drops into the middle, where the blitz leaves the hole */
  else if(V.id==='b1'){V.d=drop(d=>!G.dl.includes(d),9,by,9*k)}
  else if(V.id==='c0'){const L=d=>!G.dl.includes(d);V.d=drop(L,5,ed(7),7*k);drop(L,5,ed(-7),7*k)}
  /* FIRE ZONE (round 11): the side the blitz comes from is shut, the other side is open. A lineman drops into the quick throw behind the blitz and waits for the receiver there; the men underneath lean to that side; far away from it nobody is short. SAFETY = a safety comes in the linebacker's place */
  else if(V.id==='fz'){for(const[d]of G.cover.splice(0))if(!G.dl.includes(d))Z.push([d,{dep:8,y:d.y,w:7*k}]);G.bjs=null;V.d=drop(d=>G.dl.includes(d)&&s*(d.y-by)>0,4,ed(12),7*k);if(V.d)V.d.delay=0;/* both blitzers from the same side: the linebackers (and in SAFETY the short back) nearest to it; who is far from it covers */
   for(const d of G.rush.filter(d=>!G.dl.includes(d))){G.rush.splice(G.rush.indexOf(d),1);Z.push([d,{dep:8,y:d.y,w:7*k}])}
   const U=Z.filter(e=>e[1].dep<15&&e[0]!==V.d).sort((a,b)=>s*(b[0].y-a[0].y)),L=U.filter(e=>e[0].k==='LB'),B=V.sb?[U.find(e=>e[0].k==='DB')||L[1],L[0]]:[L[0],L[1]];V.b=[];if(V.d)for(const c of B)if(c){Z.splice(Z.indexOf(c),1);G.rush.push(c[0]);V.b.push(c[0])}
   const W=Z.filter(e=>e[1].dep<15&&e[0]!==V.d).sort((a,b)=>s*(b[0].y-a[0].y));set(W[0],6,ed(8),7*k);set(W[1],8,ed(-8),7*k)}};
 /* how the corners stand says what kind of call it is, as SHOWN (a disguise lies here too): man = tight, mostly; four deep = off; three deep = a normal cushion or off; two deep zone = 5 yd, squatting. u = the roll of rob.js clPick */
 o.stand=u=>{if(!o.on||!o.face||penOn())return undefined;const D=G.look||G.def,P=(D&&D.p)||[];let dp=0,mn=0;for(const s of P){const a=s.as;if(!a)continue;const z=a.z||a.zr||a.dp;if(z){if(z[0]>=15)dp++}else mn++}return mn>=3?u<(dp?.75:.6)?'T':null:dp>=4?(u<.6?'O':null):dp===3?(u<.35?'O':null):dp===2?null:undefined};
 const hs=k=>(dsHash((G.rs|0)+':iq:'+k)>>>4)%1000/1000;
 /* who really comes: the jobs as the snap would hand them out now (some calls take a rusher back for the tight end), then everything as it was */
 const who=()=>{const k=['cover','zone','rush','bjs','rot','rs','defs'],w=k.map(q=>G[q]),c=G.defs.map(d=>d.chIn);let r=[];try{assignDef();r=G.rush}catch(e){}k.forEach((q,i)=>G[q]=w[i]);G.defs.forEach((d,i)=>d.chIn=c[i]);return r};
 o.line=()=>{G.iqp=null;if(!o.on||!o.move||!G||penOn()||G.dfo||G.tut||G.online||typeof OL!=='undefined'&&OL.on||G.pat||!G.look||!G.recs)return;
  const D=G.def,l=G.los,bd=BD(),A=G.defs,M=new Map(),goal=A.map(d=>[d.x,d.y]),free=(i,x,y)=>goal.every((g,j)=>j===i||H(g[0]-x,g[1]-y)>=1.4),
   put=(i,...S)=>{const e=S[S.length-1];if(!free(i,e[1],e[2]))return false;goal[i]=[e[1],e[2]];M.set(A[i],S);return true};
  /* what they have learned shows first */
  const H0=o.habit(),hb=H0&&hs('learn')<(H0.n>=4?.95:.75)?H0:null,tm=k=>[.3+hs('h'+k)*.9];G.iqH=null;
  const step=(i,x,y,k)=>{x=clamp(x,l+1.5,dfDeep(1));y=clamp(y,1.5-FE,38.5+FE);const d=A[i];for(const f of[1,.7,.4]){const X=d.x+(x-d.x)*f,Y=d.y+(y-d.y)*f;if(put(i,[...tm(i+k),X,Y]))return true}return false};
  if(hb&&hb.k==='man'){const r=G.recs[hb.i];let b=null,bc=22;D.p.forEach((s,i)=>{const d=A[i],z=s.as&&(s.as.z||s.as.zr||s.as.dp);if(!d||!z||s.r==='DL'||d.clr===r)return;const dp=z[0]>=15,c=Math.abs(d.y-r.y)+(dp===!!hb.over?0:9);if(c<bc){bc=c;b=i}});
   if(b!=null){const d=A[b],over=d.x-l>=9;G.iqH={...hb,over,d};const s=sg(d.y-r.y);step(b,over?Math.max(l+10,d.x-1):l+4.5,r.y+s*Math.min(over?2.5:1.6,Math.abs(d.y-r.y)),'m')}}
  else if(hb){G.iqH=hb;const sh=hb.k==='short';A.forEach((d,i)=>{if(d.k==='DL')return;const x=d.x-l,cb=d.k==='DB'&&x<9;if(d.k==='LB'&&x<2.5)return;
    if(cb){step(i,l+(sh?2:9),d.y,'c');d.cl=sh?'T':'O'}else if(d.k==='DB')step(i,sh?Math.max(l+8,d.x-4):d.x+5,d.y,'s');else step(i,sh?Math.max(l+2.5,d.x-1.2):d.x+1.8,d.y,'l')})}
  if(H0?!o.h0||o.h0!==H0.k+H0.i:0)try{const w=H0.k==='man'?'THEY KNOW WHO YOU LIKE':H0.k==='short'?'THEY SIT ON THE SHORT ONE':'THEY BACK UP FOR THE DEEP ONE';G.tipTxt=w;G.hotMsg=typeof performance!=='undefined'?performance.now():1}catch(e){}
  o.h0=H0?H0.k+H0.i:'';
  /* the sign of a version, only when the look is honest: he who does the odd thing leans to it late */
  if(!G.iqH&&D.iqv&&D.iqv.id==='fz'){const V=D.iqv;who();if(hs('fzs')<.8)(V.b||[]).forEach((d,n)=>{const i=A.indexOf(d),y=20+V.s*(n?4:7.5);if(i>=0)for(const f of[1,.75,.5])if(put(i,[.5+n*.35+hs('vt')*.8,d.x+(l+2.4-d.x)*f,d.y+(y-d.y)*f]))break})}
  else if(!G.iqH&&D.id==='b1'&&!D.iqv&&hs('b1s')<.85){for(const d of who()){const i=A.indexOf(d);if(d.k==='DL'||i<0||d.x-l<2.6)continue;const y=d.y+(20+sg(d.y-20)*4-d.y)*.6;for(const f of[1,.75,.5])if(put(i,[.6+hs('vt')*.9,d.x+(l+2.3-d.x)*f,d.y+(y-d.y)*f]))break}}
  else if(!G.iqH&&D.iqv&&(G.look===D||G.look&&G.look.id===D.id)){const V=D.iqv;who();const i=A.indexOf(V.d),d=A[i],tv=.7+hs('vt')*1.2,go=(X,Y)=>{for(const f of[1,.6]){if(put(i,[tv,d.x+(X-d.x)*f,clamp(d.y+(Y-d.y)*f,1.5-FE,38.5+FE)]))return}};
   if(d){if(V.k==='RAT'&&V.id==='c2')go(l+9,d.y+(20-d.y)*.45);else if(V.k==='TAMPA')go(l+7.5,d.y);else if(V.k==='ROBBER')go(l+10.5,d.y);else if(V.k==='CLOUD'||V.k==='HALF')go(l+4,d.y);else if(V.id==='b1')go(l+2.2,d.y+(20-d.y)*.4);else if(V.k==='FAKE')go(d.x+1,d.y)}}
  if(G.iqH);else if(G.look!==D&&hs('hide')<.6){const sp=D.p.map(s=>s.al(l,G.recs,bd,defCtx(G.recs,l,bd,D)));for(const k of['LB','DB']){const I=[];D.p.forEach((s,i)=>{if(s.r===k&&A[i]&&A[i].k===k)I.push(i)});if(!I.length||I.length>7)continue;
    const a=share(I.map(i=>sp[i]),I,(i,s)=>H(A[i].x-s.x,A[i].y-s.y),()=>99);I.forEach((s,q)=>{const i=I[a[q]];if(i==null)return;const x=A[i].x+(Math.min(sp[s].x,dfDeep(1))-A[i].x)*.85,y=A[i].y+(clamp(sp[s].y,1.5-FE,38.5+FE)-A[i].y)*.85;if(H(x-A[i].x,y-A[i].y)>1)put(i,[.8+hs('t'+i)*1.4,x,y])})}G.iqWhy='late'}
  else if(G.look===D){const LB=D.p.map((s,i)=>[s,i]).filter(([s,i])=>s.r==='LB'&&A[i]);const RU=who(),come=LB.filter(([,i])=>RU.includes(A[i])),stay=LB.filter(([,i])=>!RU.includes(A[i])&&A[i].x-l>3);
   if(come.length&&hs('come')<.6){const[,i]=come[Math.floor(hs('who')*come.length)],d=A[i],x1=d.x;if(x1-l<3.5&&A.every(e=>e===d||H(e.x-l-5,e.y-d.y)>=1.4)){d.x=d.x0=l+5;if(!put(i,[.9+hs('w')*1.3,x1,d.y]))d.x=d.x0=x1}}
   else if(!come.length&&stay.length&&hs('show')<.35){const[,i]=stay[Math.floor(hs('who')*stay.length)],d=A[i];put(i,[.4+hs('w')*.5,l+1.7,d.y],[1.9+hs('v')*.9,d.x,d.y])}}
  A.forEach((d,i)=>{if(d.k==='DL'||M.has(d)||hs('l'+i)<.35)return;const s=hs('m'+i)<.5?-1:1;put(i,[.5+hs('n'+i)*2.2,Math.max(l+1.5,d.x+(hs('o'+i)-.5)*1.2),clamp(d.y+s*(.5+.6*hs('q'+i)),1.5-FE,38.5+FE)])});
  G.iqp={t:0,M}};
 o.pre=dt=>{const P=G.iqp;if(!P)return;P.t+=dt;if(G.mot)for(const m of G.mot.mv)P.M.delete(G.defs[m.k]);/* who went with MOTION stays there (mo.js): he walked back to his old place before */for(const[d,S]of P.M){let e=null;for(const s of S)if(P.t>=s[0])e=s;if(!e||G.mot&&G.defs.some(u=>u!==d&&H(u.x-e[1],u.y-e[2])<1.4))continue;const dx=e[1]-d.x,dy=e[2]-d.y,n=H(dx,dy),k=3.8*dt;if(P.t>e[0]+3.5){d.vx=d.vy=0;d.pmv=0}else if(n<=k||n<.05){d.x=e[1];d.y=e[2];d.vx=d.vy=0;d.pmv=0}else{let ux=dx/n,uy=dy/n,px=0,py=0;for(const e of G.defs)if(e!==d){const ex=e.x-d.x,ey=e.y-d.y,q=H(ex,ey);if(q<1.7&&ex*ux+ey*uy>-.2){const w=(1.7-q)/.8,sd=Math.abs(ex*uy-ey*ux)<.12||e.pmv?1:ex*-uy+ey*ux>0?-1:1;px+=-uy*sd*w-(q>.05?ex/q*w*.5:0);py+=ux*sd*w-(q>.05?ey/q*w*.5:0)}}ux+=px;uy+=py;const u=H(ux,uy)||1;ux/=u;uy/=u;d.x=Math.max(G.los+1,d.x+ux*k);d.y=clamp(d.y+uy*k,1-FE,39+FE);d.vx=ux*3.8;d.vy=uy*3.8;d.pmv=1}d.x0=d.x;d.y0=d.y}};
 o.fitPlay=fitPlay;
 return o})();
