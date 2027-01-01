/* ---------- PXL: how PIXEL's men and ball MOVE on the field (PIXEL LOOP, board #930). Drawing only: it reads the game, keeps its own notes beside it and never writes to it.
   One name, PXL. Every part has its own switch in PXL.on (0 = as before): legs, hand, pass, air, coast, miss.
     PXL.legs(e, live)            how he really moves on the screen: {v, run, ph, back, ox, oy}, from where he is drawn, not from the speed the game notes (it notes none for the QB's drop or a rusher)
     PXL.drawn(e, d)              drawP says how it has just drawn him; the man with the ball gets it into his hands here, so a nearer man covers it
     PXL.ball(b)                  true = drawn here (in the air, on its way from one man to the next, loose on the grass); false = the old way
     PXL.lift(t)                  px a ball in flight is higher than its height over the grass, at play time t (the trail uses it too) ---------- */
const PXL=(()=>{
const on={legs:1,hand:1,pass:1,air:1,coast:1,miss:1,throw:1,reach:1,round:1,kick:1,watch:1,joy:1,walk:1,apart:1,push:1,arms:1,down:1,ring:1,tape:1,pick:1,ko:1,juke:1,cut:1,swat:1,idle:1,oops:1,first:1};   /* his BETTER: throw, reach Dec 31, 11:00 AM ET; round, kick 1:09 PM; push, joy 2:43 PM; walk (half huddle), arms 3:10 PM ET; pick, ko 10:40 PM ET; cut, swat, idle, oops, first Jan 1, 12:30 AM ET. A new idea starts at 0, until he says yes */
const YD=12,YU=UNIT,SC=PPSPR.SCALE,CYC=1.8,      /* CYC: stride per yard, so the planted foot keeps its spot */
 GO=1.1,STOP=.65,FAR=1.3,                        /* yd/s on the screen: legs start, legs stop; FAR = a cut in one picture, not a run */
 HANDS=11,SNAP=24,TAU=.26;
let men=new WeakMap(),film=new Map(),B={k:null};
/* the QB's drop: the ready man's body and hands, with small steps. A pose for PPSPR.poses, so sprites.js stays as it is */
for(let i=0;i<8;i++){const p=i/8*Math.PI*2,legs=[];for(let j=0;j<2;j++){const q=p+j*Math.PI,c=Math.cos(q),s=Math.sin(q);legs.push([.5*c+.42,.62+.62*Math.max(0,-s)])}PPSPR.poses['drop'+i]={lean:.5,hd:.3,tilt:.02,legs,arms:PPSPR.poses.ready.arms}}
/* IDEAS: the QB cocks his arm while he aims, throws over the top and follows through (thr0 to thr2); the receiver reaches for the ball with both hands while he runs (cat0 to cat7) */
Object.assign(PPSPR.poses,{thr0:{lean:-.04,hd:.1,tilt:-.04,legs:[[.42,.3],[-.3,.2]],arms:[[-1.45,-2.75],[1.35,1.75]]},
 thr1:{lean:.2,hd:.2,tilt:.02,legs:[[.62,.42],[-.45,.3]],arms:[[2.25,2.5],[.5,1.9]]},
 thr2:{lean:.42,hd:.3,tilt:.08,legs:[[.6,.42],[-.5,.62]],arms:[[1.05,.75],[-.2,1.3]]}});
for(let i=0;i<8;i++){const P=PPSPR.solve('run',i/8).P;PPSPR.poses['cat'+i]=Object.assign({},P,{lean:.12,hd:-.08,tilt:-.14,arms:[[1.85,2.3],[1.6,2.15]]})}
function pose(e,live,fr){if(KO)return koPose(e);if(K)return kpose(e);if(on.idle&&G.mode==='presnap'){const i=idle(e,fr);if(i)return i}if(J){const j=joyPose(e);if(j)return j}if(W1&&W1.t<HOLD&&!live)return e.side===G.qb.side?'ready':'stand';if(SW&&SW.e===e&&SW.t<.34)return'swt';if(OO&&OO.e===e&&e.fall==null){if(OO.t<.24)return'cat'+(fr?fr-1:2);if(OO.t<2&&(!fr||OO.t>.9))return'hed'}if(F1&&F1.e===e&&!fr&&(e.fall==null?F1.t>.3:F1.t>UPT+UPD+.06))return'fst';const p=G.play;if(!live||!p||e.fall!=null||e.dive!=null)return null;
 if(on.cut&&p.phase==='run'&&e===p.runner&&e.jk>.24)return e.jk>.38?'juk0':'juk1';
 if(p.phase==='lv')return on.throw&&on.watch&&e===G.qb&&B.th&&B.air<.42?(B.air<.11?'thr1':'thr2'):null;
 if(on.throw&&e===G.qb&&!e.mv){if(p.phase==='back'&&p.type==='pass'&&ctrl.aim)return'thr0';if(p.phase==='air'&&p.ball&&p.ball.dur){const t=p.ball.t;if(t<.11)return'thr1';if(t<.42)return'thr2'}}
 if(on.reach&&p.phase==='air'&&p.ball&&p.ball.dur&&p.land&&!p.away&&e===p.it&&p.ball.dur-p.ball.t<.3&&Math.hypot(e.x-p.land.x,e.y-p.land.y)<3)return'cat'+(fr?fr-1:2);
 if(on.pick&&p.phase==='ret'&&p.ret&&e===p.ret.car&&p.ret.t<p.ret.pk*.8)return'cat2';   /* IDEA pick: a defender who intercepts goes up for the ball with both hands, as a receiver does */
 return null}
/* juke: the game puts a runner who jukes a whole yard to the side in one picture. Drawn: he slides over in JT s (legs); the spot is the game's. IDEA cut: he plants his foot low and pushes off */
Object.assign(PPSPR.poses,{juk0:{lean:.42,hd:.05,tilt:.06,legs:[[1.05,.45],[-.8,.5]],arms:[[.5,1.55],[-1.25,-.7]]},juk1:{lean:.12,hd:0,tilt:0,legs:[[-.62,.25],[.75,1.05]],arms:[[.5,1.55],[1.35,1]]}});
const JT=.2;
/* IDEA swat: a pass that is BROKEN UP: the defender beside the ball goes up with one hand and knocks it down and away. Before, he ran past and the ball fell */
Object.assign(PPSPR.poses,{swt:{lean:.06,hd:-.12,tilt:-.1,legs:[[.75,.55],[-.6,.55]],arms:[[2.45,2.7],[-.5,-.15]]}});
let SW=null;
/* IDEA idle: before the snap everybody stood like a photo. The linebackers and defensive backs bounce from foot to foot, the QB points at the defense and lifts a foot, as if he called the signals. The line and the receivers stay still: a man of the offense who moves now gets a flag.
   One clock, the same for every play and every defender, so it gives nothing away. Not with reduced motion, not online */
Object.assign(PPSPR.poses,{idl1:{lean:.5,hd:.26,tilt:.02,legs:[[.95,1.0],[-.05,.95]],arms:[[.3,1.3],[.05,1.05]]},idl2:{lean:.55,hd:.3,tilt:.02,legs:[[1.15,1.75],[.05,.4]],arms:[[.75,1.7],[-.15,.9]]},
 idq1:{lean:.35,hd:.1,tilt:0,legs:[[.75,.9],[-.05,.5]],arms:[[1.5,1.6],[.3,1.25]]},idq2:{lean:.45,hd:.25,tilt:.02,legs:[[1.25,1.2],[.02,.35]],arms:[[.55,1.45],[.25,1.2]]}});
let IT=0,IR=false;
function idle(e,fr){if(fr||IR||W1||HL.rp||G.lv||G.online||e.fall!=null||e.dive!=null)return null;if(e.k==='LB'||e.k==='DB'){const i=G.defs.indexOf(e),c=(IT+i*.77)%(2.1+i%3*.3);return c<.26?'idl1':c<.52?'idl2':c<.78?'idl1':c<1.04?'idl2':null}
 if(e===G.qb){const c=IT%4.4;return c>1&&c<1.9?'idq1':c>3&&c<3.3?'idq2':null}return null}
function swat(){const p=G.play;if(!on.swat||HL.rp||G.lv||!p||p.phase!=='done'||p.why!=='BROKEN UP'){SW=null;return}if(!SW||SW.p!==p){const a=B.at||p.land;let e=null,m=3;if(a)for(const d of G.defs){const q=Math.hypot(d.x-a.x,d.y-a.y)-(d===p.wby?1.5:0);if(d.fall==null&&d.dive==null&&q<m){m=q;e=d}}SW={p,e,t:0};if(e&&B.v)B.v={x:-B.v.x*.3,y:((a.y-e.y)>=0?1:-1)*4.5}}SW.t+=ANIM_DT}
/* IDEA oops: a DROPPED pass: the ball jumps out of his hands, and he holds his helmet. Before, it fell beside him and he stood there */
Object.assign(PPSPR.poses,{hed:{lean:.2,hd:.3,tilt:.16,legs:[[.24,.16],[-.16,.08]],arms:[[1.5,3.5],[1.2,3.3]]}});
let OO=null;
/* IDEA first: a FIRST DOWN: the man with the ball gets up and points down the field. Before, he lay there until the next play. fall(e) = the clock of his fall for the drawing: it runs back when he gets up */
Object.assign(PPSPR.poses,{fst:{lean:-.04,hd:0,tilt:-.03,legs:[[.3,.12],[-.3,.1]],arms:[[1.72,1.76],[-.15,.2]]}});
let F1=null;
function pxFirst(){const p=G.play;if(!on.first||HL.rp||G.lv||G.online||G.mode!=='banner'||!p||p.phase!=='done'||!p.runner||!G.bn||!/^FIRST DOWN/.test(G.bn.t||'')){F1=null;return}if(!F1||F1.p!==p)F1={p,e:p.runner,t:0};F1.t+=ANIM_DT}
const UPT=.75,UPD=.35,fall=e=>F1&&F1.e===e&&F1.t>UPT?Math.min(e.fall,Math.max(0,UPD-(F1.t-UPT))):e.fall;
function oops(){const p=G.play;if(!on.oops||HL.rp||G.lv||!p||p.phase!=='done'||p.why!=='DROPPED'){OO=null;return}if(!OO||OO.p!==p){const a=B.at||p.land;let e=null,m=3;if(a)for(const r of G.recs){const q=Math.hypot(r.x-a.x,r.y-a.y)-(r===p.it?1:0);if(r.fall==null&&q<m){m=q;e=r}}OO={p,e,t:0};if(e&&B.v&&B.at&&B.th&&on.air){B.v={x:B.v.x*.12,y:B.v.y*.12+((a.y-e.y)>=0?1:-1)*1.5};B.fr={x:B.at.x,y:B.at.y,h:B.at.h,vh:40,n:0}}}OO.t+=ANIM_DT}
/* the QB walks back with his face to the field: small steps, played backwards */
const drop=(e,live,mv)=>{const f=G.play&&G.play.phase;return mv.dr=e===G.qb&&(!live||f==='back'||f==='air'||f==='lv'&&B.h===e)&&!e.mv&&mv.ux<-.1};
/* the receiver turns to the ball, unless he runs straight away from it (then it comes over his shoulder) */
const turn=(e,px,face)=>px==='fst'?(FLIP?-1:1):KO?(FLIP?-1:1)*(Math.abs(noteOf(e).ux)>1.2?Math.sign(noteOf(e).ux):e.side===G.qb.side?1:-1):(J||W1)&&noteOf(e).tf?noteOf(e).tf:G.lv&&e===G.qb&&noteOf(e).dr?(FLIP?-1:1):px&&px[0]==='c'&&Math.abs(noteOf(e).ux)<3.2&&G.play&&G.play.ball?(sx(G.play.ball.sx)>sx(e.x)?1:-1):face;
/* pictures the ideas need, made before the snap (ps.js figAhead) */
const ahead=()=>[].concat(on.first?[...G.recs,G.qb].map(d=>[d,'fst']):[],on.oops?G.recs.map(d=>[d,'hed']):[],on.idle?[[G.qb,'idq1'],[G.qb,'idq2'],...G.defs.filter(d=>d.k!=='DL').flatMap(d=>[[d,'idl1'],[d,'idl2']])]:[],on.throw?[[G.qb,'thr0'],[G.qb,'thr1'],[G.qb,'thr2']]:[],on.reach?G.recs.flatMap(r=>[0,1,2,3,4,5,6,7].map(i=>[r,'cat'+i])):[],on.cut?[...G.recs.filter(r=>r.k!=='TE'),G.qb].flatMap(r=>[[r,'juk0'],[r,'juk1']]):[],on.swat?G.defs.filter(d=>d.k!=='DL').map(d=>[d,'swt']):[],on.pick?G.defs.filter(d=>d.k!=='DL').map(d=>[d,'cat2']):[]);
const aheadR=e=>{if(on.round)for(let k=0;k<8;k++)for(const bk of[0,1]){const n=FIG.n;pxPic(e,k/8,bk);if(FIG.n>n)return true}return false};
const noteOf=e=>{if(HL.rp){const k=e.side+e.k+(e===G.qb?0:e.k==='OL'?G.ol.indexOf(e):Math.max(G.recs.indexOf(e),G.defs.indexOf(e)))+'|'+HL.rp.i;let m=film.get(k);if(!m){if(film.size>60)film.clear();film.set(k,m={})}return m}
 let m=men.get(e);if(!m)men.set(e,m={});return m};
/* IDEA kick: the game lets the ball fly from the first moment and moves nobody. Drawn here: a kicker (a punt: the man behind the center; a field goal: the kicker, with a holder), LEAD s for his steps, then the ball flies a little faster and lands at the same time; the ends run down; a returner takes the punt (one more man, never in the game's lists) */
Object.assign(PPSPR.poses,{pnt0:{lean:.12,hd:.3,tilt:.05,legs:[[.5,.35],[-.35,.2]],arms:[[.75,1.45],[.6,1.3]]},kck1:{lean:-.02,hd:.35,tilt:.1,legs:[[.6,.1],[-.3,.05]],arms:[[-.55,-.1],[1.1,1.5]]},
 kck2:{lean:-.2,hd:.2,tilt:.02,legs:[[1.45,.08],[-.08,.04]],arms:[[-.95,-.5],[1.25,1.7]]},hold:{lean:.78,hd:.55,tilt:.1,legs:[[1.3,1.7],[-.1,1.5]],arms:[[.7,.75],[.45,.7]]}});
let K=null;
/* IDEA joy: my touchdown. The man who scored holds the ball up and jumps, the three nearest run to him and jump too, the others let their heads hang. Only while the banner and the choice after it are up */
Object.assign(PPSPR.poses,{win:{lean:-.06,hd:-.2,tilt:-.12,legs:[[.2,.1],[-.2,.12]],arms:[[2.75,3],[-2.6,-2.95]]},winj:{lean:-.04,hd:-.2,tilt:-.12,legs:[[.55,.95],[-.05,.7]],arms:[[2.85,3.05],[-2.75,-3.05]]},sad:{lean:.3,hd:.55,tilt:.5,legs:[[.12,.05],[-.1,.05]],arms:[[.25,.4],[.12,.3]]}});
for(let i=0;i<8;i++)PPSPR.poses['sad'+i]=Object.assign({},PPSPR.solve('run',i/8).P,{lean:.22,hd:.5,tilt:.45,arms:[[.25,.4],[.05,.2]]});   /* he walks with his head down */
let J=null;
function joy(){if(HL.rp){joyR();return}const p=G.play,ok=on.joy&&on.hand&&!LV.on&&!G.lv&&!G.dfo&&p&&p.phase==='done'&&B.k===p&&B.h&&B.h.side==='me'&&(G.mode==='patchoice'||G.mode==='banner'&&G.bn&&/^(TOUCHDOWN|TWO-POINT CONVERSION GOOD)/.test(G.bn.t||''));if(!ok){J=null;return}
 if(!J||J.p!==p){const s=B.h,at=e=>{const m=noteOf(e);return[e.x+(m.ox||0),e.y+(m.oy||0)]},c=at(s);J={p,s,t:0,all:[...G.defs,G.qb,...G.recs,...G.ol],m:[G.qb,...G.recs,...G.ol].filter(e=>e!==s&&e.fall==null).map(e=>{const a=at(e);return[e,Math.hypot(a[0]-c[0],a[1]-c[1])]}).sort((a,b)=>a[1]-b[1]).slice(0,3).map(q=>q[0])}}
 J.t+=ANIM_DT}
/* the same party in a replay (joyR): the men of a replay are new copies in every picture, so they are found again by their place in the line-up. PXL.tail: a touchdown in the HIGHLIGHTS stays a moment longer, so the party is seen */
const isTd=c=>!c.dfo&&/yd TD /.test((c.cap||'')+' ');   /* hl.js writes it into the caption */
function joyR(){const p=G.play,k=key(),T=TPR.get(k.rp);if(!on.joy||!on.hand||!T||!isTd(k)||!p||p.phase!=='done'||!p.hd){J=null;return}const L=[...G.defs,G.qb,...G.recs,...G.ol];
 if(!J||J.p!==k){const c=p.hd,m=noteOf(c),x=c.x+(m.ox||0),y=c.y+(m.oy||0);J={p:k,t:0,si:L.indexOf(c),mi:L.map((e,i)=>{const n=noteOf(e);return[i,e,Math.hypot(e.x+(n.ox||0)-x,e.y+(n.oy||0)-y)]}).filter(q=>q[1].side==='me'&&q[1]!==c&&q[1].fall==null).sort((a,b)=>a[2]-b[2]).slice(0,3).map(q=>q[0])}}
 J.all=L;J.s=L[J.si];J.m=J.mi.map(i=>L[i]);J.t+=ANIM_DT}
const tail=c=>{const T=c&&c.rp&&TPR.get(c.rp);return on.tape&&on.joy&&on.hand&&T&&isTd(c)?1.6:0};
const SPOT=[[-1.9,-.6],[1.8,.7],[-1,1.9]];
function joyMove(e,m){const dt=ANIM_DT,i=J.m.indexOf(e);m.hop=0;m.tf=0;m.jy=0;if(e===J.s){if(J.t>.45&&e.fall==null){m.jy=1;m.hop=Math.max(0,Math.sin((J.t-.45)*8.5))*5}return}
 const s=noteOf(J.s);if(e.side!=='me'){if(e.fall!=null||e.dive!=null||J.t<.4)return;   /* his words: the defenders walk away, don't overlap them: back up the field, each in his own lane, round everybody who is in the way */
  const X=e.x+(m.ox||0),Y=e.y+(m.oy||0);let vx=-2.1,vy=0;for(const q of J.all){if(q===e)continue;const n=noteOf(q),a=X-q.x-(n.ox||0),b=Y-q.y-(n.oy||0),d=Math.hypot(a,b*1.3)||.01,R=q.side===e.side?2.4:4.6;if(d<R){const k=(R-d)/R*(q.side===e.side?5:9);vy+=(Math.abs(b)>.15?Math.sign(b):J.all.indexOf(e)%2?1:-1)*k;if(a>0)vx+=k*.35}}
  vy=clamp(vy,-3.6,3.6);if(Y<2)vy=Math.max(vy,.5);if(Y>38)vy=Math.min(vy,-.5);m.wx=(m.wx||0)+(vx-(m.wx||0))*Math.min(1,dt*7);m.wy=(m.wy||0)+(vy-(m.wy||0))*Math.min(1,dt*7);m.ox=(m.ox||0)+m.wx*dt;m.oy=(m.oy||0)+m.wy*dt;const v=Math.hypot(m.wx,m.wy);m.st+=v*dt*CYC;m.v=v;m.run=v>.6;m.tf=FLIP?1:-1;m.ux=m.uy=0;return}
 if(i<0||J.t<.25)return;const tx=J.s.x+(s.ox||0)+SPOT[i][0]-e.x,ty=J.s.y+(s.oy||0)+SPOT[i][1]-e.y,dx=tx-(m.ox||0),dy=ty-(m.oy||0),d=Math.hypot(dx,dy);
 if(d<.15){m.v=0;m.run=false;m.jy=1;m.tf=(sx(J.s.x+(s.ox||0))>sx(e.x+m.ox)?1:-1);m.hop=Math.max(0,Math.sin(J.t*8.5+1.7*(i+1)))*4;return}
 let ax=dx/d,ay=dy/d;for(const q of J.all){if(q.side===e.side||q.fall!=null)continue;const n=noteOf(q),a=e.x+(m.ox||0)-q.x-(n.ox||0),b=e.y+(m.oy||0)-q.y-(n.oy||0),h=Math.hypot(a,b)||.01,k=(3.4-h)/3.4;if(k>0&&-(a*ax+b*ay)>-.6){const g=Math.sign(ax*b-ay*a)||1;ax+=-ay*g*k*2.2+a/h*k*.5;ay+=ax*g*k*2.2+b/h*k*.5}}
 const l=Math.hypot(ax,ay)||1,w=Math.min(d,7*dt);m.ox=(m.ox||0)+ax/l*w;m.oy=(m.oy||0)+ay/l*w;m.st+=w*CYC;m.v=7;m.run=true;m.tf=Math.abs(dx)>.3?(FLIP?-1:1)*Math.sign(dx):0}
function joyPose(e){const m=noteOf(e);if(m.jy)return m.hop>1?'winj':'win';if(e.side!=='me'&&e.fall==null&&e.dive==null&&J.t>.5)return m.run?'sad'+(Math.floor(m.st*2)%8):'sad';return null}
/* IDEA walk (his words, Dec 31, 2:46 PM ET: a cut to a semi huddle close to the line, the defenders loosely on the other side, then to the line-up, fast): each man starts a few yards toward the middle of his group, stands a moment and runs the short way to his place. HOLD + WT s in all; a snap puts everybody in place at once. The marks stand at the right places from the start */
let W1=null,wm='';const HOLD=.22,WT=.6;
const line=()=>[...G.ol,G.qb,...G.recs,...G.defs];
function huddle(){const L=line(),me=G.qb.side,P=L.map(e=>{const o=e.side===me,cx=G.los+(o?-4.6:4.8),cy=20+BD()*.6,a=cx-e.x,b=cy-e.y,n=Math.hypot(a,b)||1,k=Math.min(e.k==='OL'?2.6:5.4,n*.62)/n;return[e.x+a*k,e.y+b*k]});
 for(let t=0;t<14;t++)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=P[j][0]-P[i][0],b=P[j][1]-P[i][1],d=Math.hypot(a,b)||.01,R=1.75;if(d<R){const k=(R-d)/2/d,x=a?a*k:.1,y=b?b*k:.1;P[i][0]-=x;P[i][1]-=y;P[j][0]+=x;P[j][1]+=y}}
 return P.map((q,i)=>{const o=L[i].side===me;q[0]=o?Math.min(q[0],G.los-1.3):Math.max(q[0],G.los+1.6);return[q[0]-L[i].x,q[1]-L[i].y]})}
function walk(){const md=G.mode,fresh=md==='presnap'&&wm!=='presnap';wm=md;if(!on.walk||HL.rp||LV.on||G.lv||G.dfo||G.online){W1=null;return}
 if(md==='live'){if(W1){W1.t=Math.max(W1.t,HOLD)+ANIM_DT*4;if(W1.t>HOLD+WT+.1)W1=null}return}
 if(md!=='presnap'){W1=null;return}
 if(fresh)W1={g:G,t:0,o:huddle(),q:G.qb};if(W1){if(W1.t>0||!fresh)W1.t+=ANIM_DT;W1.l=line();if(W1.t>HOLD+WT+.1||W1.g!==G||W1.q!==G.qb)W1=null}}
function walks(e,m){const i=W1.l.indexOf(e);if(i<0)return false;const u=clamp((W1.t-HOLD-(e.k==='WR'?0:(i*7%4)*.03))/(WT-.09),0,1),k=1-u*u*(3-2*u),o=W1.o[i],x=o[0]*k,y=o[1]*k,d=m.ox==null?0:Math.hypot(x-m.ox,y-m.oy),dt=ANIM_DT;m.ox=x;m.oy=y;if(u>=1){m.ox=m.oy=0;m.v=0;m.run=false;m.tf=0;m.ux=m.uy=0;return true}
 if(u<=0){m.v=0;m.run=false;m.ux=m.uy=0;m.tf=(FLIP?-1:1)*(e.side===G.qb.side?(e===G.qb||e.x+x<G.los-5?1:e.k==='OL'?-1:1):-1);return true}
 m.st=(m.st||0)+Math.min(d,1)*CYC;if(dt>0){m.v=d/dt}m.ux=-o[0]/WT;m.uy=-o[1]/WT;m.run=m.v>GO;m.tf=Math.abs(m.ux)>1?(FLIP?-1:1)*Math.sign(m.ux):0;return true}
function kick(){if(!on.kick||HL.rp||LV.on||G.lv){K=null;return null}
 if(G.mode==='kick'&&G.kick&&(!K||K.k!==G.kick)){const k=G.kick,p=k.type==='punt',kp=G.recs.find(e=>e.k==='K')||G.qb,man=p?G.qb:kp;K={k,p,man,g:G,hold:p||man===G.qb?null:G.qb,lead:Math.min(.28,k.dur*.25),sx:p?man.x+1.5:k.sx,sy:p?man.y:20,d:0};
  if(p&&!k.tb&&!k.short){const o=G.defs.reduce((a,b)=>b.x>a.x?b:a);K.ret={k:'DB',side:o.side,num:o.num,tone:(o.tone+1)%3,x:k.fx+6,y:k.fy+(k.fy>20?-4:4),vx:0,vy:0,ph:.3,fall:null,dive:null,miss:null,pick:null,stun:0}}}
 if(K&&(K.g!==G||G.mode!=='kick'&&G.mode!=='banner'))K=null;if(K)K.t=G.mode==='kick'?K.k.t:K.k.dur;return K}
const extra=()=>{const k=kick();if(!k||!k.ret)return[];const e=k.ret,u=clamp((k.t-.1)/(k.k.dur*.9-.1),0,1),f=u*(2-u);e.x=k.k.fx+.3+6*(1-f);e.y=k.k.fy+(k.k.fy>20?-4:4)*(1-f);return[e]};
/* where a man stands during a kick: his way in yards from his own spot, and his steps */
function kicks(e,m){const k=K,t=k.t,dt=ANIM_DT;let x=0,y=0;if(e===k.ret){const d=m.x==null?0:Math.hypot(e.x-m.x,e.y-m.y);m.v=dt>0?d/dt:m.v||0;m.st=(m.st||0)+Math.min(d,1)*CYC;m.ox=m.oy=0;m.x=e.x;m.y=e.y;m.ux=-2;m.uy=0;m.run=m.v>1;return m}
 if(e===k.man){const u=clamp(t/k.lead,0,1);x=k.p?.9*u:(k.sx-.75-e.x)*u;y=k.p?0:(k.sy-e.y)*u;m.run=!k.p&&u<1}
 else if(k.p&&e.k==='WR'&&e.side==='me'){const s=Math.max(0,t-.1);x=Math.min(6.5*s,9);m.run=G.mode==='kick'}else m.run=false;
 const d=Math.hypot(x-(m.ox||0),y-(m.oy||0));m.st=(m.st||0)+Math.min(d,1)*CYC;m.ox=x;m.oy=y;m.v=m.run?5:0;m.ux=m.uy=0;m.x=e.x;m.y=e.y;m.kk=1;return m}
function kpose(e){const k=K;if(!k)return null;if(e===k.man){if(k.t<k.lead*.8)return k.p?'pnt0':null;return k.t<k.lead*1.02?'kck1':k.t<k.lead+.55?'kck2':'stand'}if(e===k.hold)return'hold';if(e===k.ret)return k.t>k.k.dur*.6&&G.mode==='kick'?'cat'+(noteOf(e).run?Math.floor(noteOf(e).st*2)%8:2):null;if(G.mode==='kick'&&(e.k==='OL'||e.k==='DL'||e.k==='TE'))return'ready';return null}
/* the ball of a kick */
function kball(){const k=K,q=k.k,t=k.t;let x,y,h;if(t<k.lead){const u=t/k.lead;x=k.p?k.man.x+.6+.9*u:k.sx;y=k.sy;h=k.p?11-7*u*u:3}else{const u=clamp((t-k.lead)/(q.dur-k.lead),0,1);x=k.sx+(q.fx-k.sx)*u;y=k.sy+(q.fy-k.sy)*u;h=(k.p?4:3)+Math.sin(Math.PI*u)*(k.p?14:q.blk?3:7)*5+(k.ret?11*u*u:0)}
 if(k.ret&&G.mode!=='kick'&&B.kh){small(B.kh.x,B.kh.y,B.kh.a);return}figUnits();PPSPR.ball(FX,sx(x),sy(y),(h-3)/5);FX.setTransform(1,0,0,1,0,0)}
/* IDEA ko: a kickoff. The game shows none; behind the banners ONSIDE KICK, 2ND HALF KICKOFF and (after KICK DEEP) OPPONENT DRIVE the last play stood frozen. Drawn there instead, from a copy of G (p4-bnr.js render, as a replay is): eleven men kick, eleven wait. No banner gets longer, the result is the game's */
let KO=null,kl='';
const KY=[3,7,11,14.5,17.5,22.5,25.5,29,33,37];
function koG(){const md=G?G.mode:'',was=kl;kl=md;const b=md==='banner'&&G.bn;if(!on.ko||!b||HL.rp||LV.on||DS.on||PS.on||G.lv||G.online||G.dfo||G.tut||OL.on||n3Game()||!G.defs||G.defs.length<11){KO=null;return null}
 if(!KO||KO.b!==b){const t=b.t||'',ons=/^ONSIDE KICK/.test(t),sec=t==='2ND HALF KICKOFF',deep=sec||t==='OPPONENT DRIVE'&&was==='kickoff';if(!ons&&!deep){KO=null;return null}
  const cp=e=>Object.assign({},e,{fall:null,dive:null,miss:null,pick:null,stun:0,lock:0,hit:0,vx:0,vy:0,mv:0}),me=[G.qb,...G.recs,...G.ol].map(cp),op=G.defs.map(cp),mk=!sec||G.first==='me',A=mk?me:op,R=mk?op:me,X=x=>mk?x:100-x;
  A.forEach((e,i)=>{e.x=X(i?34:27.5);e.y=i?KY[i-1]:19});R.forEach((e,i)=>{if(ons){e.x=X(i<8?45.8:56);e.y=i<8?4+i*4.6:[10,20,30][i-8]}else{e.x=X(i<5?48:i<9?62:92);e.y=i<5?6+i*7:i<9?8+(i-5)*8:[14,27][i-9]}});
  const L=ons?[45.2,30]:[97,23],ok=/RECOVERED/.test(t),near=(M,a)=>M.filter((e,i)=>i||M!==A).sort((p,q)=>Math.hypot(p.x-X(a[0]),p.y-a[1])-Math.hypot(q.x-X(a[0]),q.y-a[1]));
  KO={b,t:0,ons,A,R,X,mk,L,w:near(ons&&ok===mk?A:R,L)[0],got:0,men:[...A,...R],far:near(A,L),fr:near(R,L)};
  KO.g=Object.assign({},G,{qb:me[0],recs:me.slice(1,1+G.recs.length),ol:me.slice(1+G.recs.length),defs:op,play:{phase:'done',type:'run',t:0,ret:{}},rn:null,kick:null,los:-60,fd:-60,lvPre:null,dfOv:null});KO.kx=null}
 const k=KO,dt=ANIM_DT;k.t+=dt;const t=k.t,T0=.5,s=k.mk?1:-1,go=(e,x,y,v)=>{const a=k.X(x)-e.x,c=y-e.y,d=Math.hypot(a,c);if(d>.02&&dt>0){const q=Math.min(1,v*dt/d);e.x+=a*q;e.y+=c*q}};
 let x=35,y=20,h=3;const K0=k.A[0];if(t<T0){if(t>.1)go(K0,34.2,19.6,17)}else{const u=clamp((t-T0)/(k.ons?.9:1.15),0,1);x=35+(k.L[0]-35)*u;y=20+(k.L[1]-20)*u;
  if(k.ons){const q=u*3%1,n=Math.floor(u*3);h=2.5+(u<1?4*q*(1-q)*[9,14,6][Math.min(2,n)]:0)}else h=3+Math.sin(Math.PI*u)*62+8*u*u;
  if(k.ons){[k.far,k.fr].forEach((M,j)=>M.slice(0,7).forEach((e,i)=>{const w=e===k.w,g=(i+j*.5)/7*6.28,mine=(j?k.R:k.A).includes(k.w),r=w?0:mine?i<3?1.5:2.8:i<2?2.4:3.4;if(e.fall==null)go(e,k.L[0]+Math.cos(g)*r,k.L[1]+Math.sin(g)*r*1.1,w?(j?6:10.5):mine?j?5.5:8.5:j?3.6:7.5)}));if(u>=1&&!k.got&&Math.hypot(k.w.x-k.X(k.L[0]),k.w.y-k.L[1])<.5){k.got=1;k.w.fall=0;k.w.fdir=k.w.side==='me'?1:-1}}
  else{k.A.forEach((e,i)=>i?go(e,95,e.y+(20-e.y)*.25,7+(i%3)*.5):go(e,39,20,4));k.R.forEach((e,i)=>{if(e===k.w)go(e,k.L[0]+.3,k.L[1],8);else if(i<9)go(e,i<5?60:72,e.y,5.5)});if(u>=1)k.got=1}}
 k.bx=k.X(x);k.by=y;k.h=h;k.g.bp={x:k.bx,y,z:0};const c=clamp(k.X(k.ons?41:Math.max(38,x))-VW/2,-12,112-VW);k.kx=k.kx==null?c:k.kx+(c-k.kx)*Math.min(1,dt*5);k.g.kx=k.kx;return k.g}
function koPose(e){const k=KO,t=k.t;if(e.fall!=null)return'stand';if(e===k.A[0])return t<.5?null:t<.57?'kck1':t<.95?'kck2':null;if(!k.ons&&e===k.w&&t>1.35&&t<1.85)return'cat2';return t<.5&&(k.A.includes(e)||k.R.indexOf(e)<8)?'ready':null}
function koBall(){const k=KO;if(k.got&&k.at)return;figUnits();PPSPR.ball(FX,sx(k.bx),sy(k.by),(k.h-3)/5);FX.setTransform(1,0,0,1,0,0)}
/* tape: a replay's film (rpf.js) holds only where the men were, so in every replay nobody was tackled, nobody missed and a dropped ball hung in the air. While a play runs, who falls, dives, misses or holds a block is noted here beside its film (never in the file that is saved or sent), and the replay shows it at the same moment */
const TP=new WeakMap(),TPR=new WeakMap();let tr=null,trT=0;
function pxNote(){const p=G.play,P=RPF.p;if(!on.tape||!p||G.lv||LV.on||G.mode==='kick'||G.mode==='presnap')return;let T=TP.get(p);if(!T){if(!P||P.ref!==p)return;TP.set(p,T={ev:[],w:[],e:null,ls:[]});TPR.set(P.play,T)}
 if(T.e!=null&&T.n>3)return;let i=0;for(const g of[[G.qb],G.recs,G.defs,G.ol])for(const e of g){const w=T.w[i]||(T.w[i]={}),t=p.t,mk=k=>T.ev.push({i,k,t,d:e[k==='fall'?'fdir':k==='dive'?'ddir':k==='miss'?'mdir':'ldir']||1,s:e.stun||0});
   for(const k of['fall','dive','miss'])if(e[k]!=null){if(!w[k]){w[k]=1;mk(k)}}else w[k]=0;
   if(!!e.lock!==!!w.lock){w.lock=e.lock?1:0;if(e.lock)mk('lock');else for(let j=T.ev.length-1;j>=0;j--)if(T.ev[j].i===i&&T.ev[j].k==='lock'){T.ev[j].z=t;break}}i++}
 if(p.phase==='done'){T.e=T.e==null?p.t:T.e;T.n=(T.n||0)+1;if(B.k===p)T.h=B.h?[G.qb,...G.recs,...G.defs].indexOf(B.h):-1}}   /* T.h: who had the ball at the whistle: a man tackled as he catches it has it for no picture of the film */
/* the copy of the game for one frame of a replay (hl.js hlG): put the notes on the men */
function tape(g,r,c,last){const T=on.tape&&TPR.get(c.rp);if(!T)return g;const t1=r.mode==='last'?1:last*1.1/HL_SEC,end=T.e==null?last:Math.min(T.e,last),tt=r.t*t1<last?r.t*t1:last+r.t-last/t1,L=[g.qb,...g.recs,...g.defs,...g.ol];
 for(const q of T.ev){const e=L[q.i],u=tt-Math.min(q.t,last);if(!e||u<0)continue;if(q.k==='fall'){e.fall=u;e.fdir=q.d}else if(q.k==='dive'){e.dive=u;e.ddir=q.d}else if(q.k==='miss'){if(u<Math.max(.5,q.s)){e.miss=u<.5?u:null;e.mdir=q.d;e.stun=Math.max(0,q.s-u)}}else if(q.z==null?tt<end:tt<q.z){e.lock=1;e.ldir=q.d}}
 if(tt>=end&&T.e!=null){const b=curBallOf(g);g.play.phase='done';g.play.hd=T.h>=0?L[T.h]:null;g.bp=g.play.hd?{x:g.play.hd.x+.5,y:g.play.hd.y,z:0}:b}return g}
const curBallOf=g=>g.play.ball||(g.play.runner?{x:g.play.runner.x+.5,y:g.play.runner.y,z:0}:{x:g.qb.x+.5,y:g.qb.y,z:0});
/* a replay that starts, or starts again: no notes of the time before */
function rewind(){const r=HL.rp;if(!r){tr=null;return}if(tr!==r||r.t<trT){film.clear();B={k:null};PU={p:null};J=null}tr=r;trT=r.t}
/* IDEA push: a man who is tackled at a run slides on with it, up to a yard and a third, and takes the men who hold him along; hit from the front only a little. He never slides over the line to gain or the goal line: where he is down is the game's word */
let PU={p:null};
function push(){const p=key();if(PU.p===p)return PU.ok;const r=[G.qb,...G.recs,...G.defs].find(e=>e.fall!=null);PU={p,ok:!!r,t:0,x:0,y:0};if(!r)return false;const m=noteOf(r),q=(r.fdir||1)*m.ux<0?.25:1;let x=clamp((m.ux||0)*.19*q,-1.3,1.3),y=clamp((m.uy||0)*.19,-1,1);
 for(const g of[G.fd,100])if(r.x<g&&x>0)x=Math.min(x,Math.max(0,g-.9-r.x));if(r.x>0&&x<0)x=Math.max(x,Math.min(0,.9-r.x));if(r.y+y<1||r.y+y>39)y=0;PU.x=x;PU.y=y;return true}
function legs(e,live,again){const m=noteOf(e),dt=ANIM_DT;if(again)return m;if(KO)live=1;if(K&&(G.mode==='kick'||G.mode==='banner'))return kicks(e,m);if(m.kk){m.kk=0;m.ox=m.oy=0}
 if(W1){if(m.st==null)m.st=(e.ph||0)*4;if(walks(e,m)){m.x=e.x;m.y=e.y;return m}}
 if(m.x==null){m.v=(Math.abs(e.vx||0)+Math.abs(e.vy||0))*.6;m.ux=(e.vx||0)*.6;m.uy=(e.vy||0)*.6;m.st=(e.ph||0)*4;m.run=false;m.ox=m.oy=0}
 else if(dt>0){let dy=e.y-m.y;if(live&&on.juke&&e.jk>0&&!(m.jk>0)){m.jt=0;m.jo=Math.abs(dy)>.55?-Math.sign(dy):0;dy+=m.jo}const dx=e.x-m.x,d=Math.hypot(dx,dy);
  if(d>FAR){m.v=m.ux=m.uy=0;m.ox=m.oy=0;m.co=0}
  else if(live){const k=Math.min(1,dt*30);m.ux+=(dx/dt-m.ux)*k;m.uy+=(dy/dt-m.uy)*k;m.v=Math.hypot(m.ux,m.uy);m.idle=d/dt<.45?(m.idle||0)+dt:0;if(m.idle>.04)m.v=0;m.st+=d*CYC;m.co=0;m.ox=m.oy=0;if(m.jo){m.jt+=dt;const u=m.jt/JT;if(u<1)m.oy=m.jo*(1-u*u*(3-2*u));else m.jo=0}}
  else if(on.coast&&on.legs&&G.play&&G.play.phase==='done'&&e.fall==null&&e.dive==null){   /* the whistle: he runs out his last steps */
   if(!m.co){m.co=1;m.k=TAU;m.ux=clamp(m.ux,-7,7);m.uy=clamp(m.uy,-7,7);for(const q of[G.qb,...G.recs,...G.defs])if(q!==e){const a=q.x-e.x,b=q.y-e.y,n=Math.hypot(a,b)||1;if(n>4)continue;if(q.fall!=null){if((a*m.ux+b*m.uy)>0)m.k=Math.min(m.k,Math.max(.05,(n-1.2)*.09));continue}const o=noteOf(q),c=(a*(m.ux-(o.ux||0))+b*(m.uy-(o.uy||0)))/n;if(c>.5&&a*m.ux+b*m.uy>0)m.k=Math.min(m.k,Math.max(.03,(n-1)/c))}}   /* and not into another man */
   const f=Math.exp(-dt/m.k),g=m.k*(1-f);m.ox+=m.ux*g;m.oy+=m.uy*g;if(m.uy<0&&e.y+m.oy<Math.min(e.y,.35)&&!bqOn()){m.oy=Math.min(e.y,.35)-e.y;m.uy=0}m.st+=Math.hypot(m.ux,m.uy)*g*CYC;m.ux*=f;m.uy*=f;m.v=Math.hypot(m.ux,m.uy)}
  else if(on.push&&G.play&&G.play.phase==='done'&&(e.fall!=null||e.dive!=null)&&push()){const k=1-Math.pow(1-Math.min(1,PU.t/.4),2);m.ox=PU.x*k;m.oy=PU.y*k;m.v=0}
  else{m.v=m.ux=m.uy=0;if(!G.play)m.ox=m.oy=0}}
 m.jk=e.jk;m.x=e.x;m.y=e.y;if(m.v>GO)m.run=true;else if(m.v<STOP)m.run=false;
 if(J)joyMove(e,m);else if(m.hop||m.tf||m.jy)m.hop=m.tf=m.jy=0;if(SW&&e===SW.e&&SW.t<.4)m.hop=Math.sin(Math.PI*SW.t/.4)*6;return m}
/* IDEA round: a man who runs up or down the field shows his back or his front (PPSPR.frontMake, as on the kick screen), with some reluctance to change; null = from the side as before, also while his picture isn't made yet */
function round(e,pose,ph){if(!on.round||pose!=='run'||e.lock)return null;const m=noteOf(e),a=Math.abs(m.ux)*YD,b=Math.abs(m.uy)*YU;m.up=m.up?b>a*.9:b>a*1.5;if(!m.up)return null;const k=ph+(m.uy<0?8:0);if(m.pk===k&&m.pf===FIG.bmp&&m.pr===FIG.R)return m.pb;const b1=pxPic(e,ph,m.uy<0?1:0);if(b1){m.pk=k;m.pf=FIG.bmp;m.pr=FIG.R;m.pb=b1}return b1}
function pxPic(e,ph,bk){const k='fb'+e.side+(e.tone%3)+'|'+ph+'|'+bk+'|'+FIG.R;let b=FIG.bmp[k];if(b)return b;if(FIG.live&&FIG.left<=0)return null;FIG.left--;FIG.n++;b=FIG.bmp[k]=PPSPR.frontMake(uniOf(e.side),SK[e.tone%3][0],'run',ph,!!bk,FIG.R*SC);b.bk=bk;return b}
/* a missed tackle: he lunges, lies there as long as the game holds him (stun) and gets up; the time for PPSPR.lean('miss'), .25 = flat on the grass. Before, he stood up at once and was half see-through */
function miss(e){if(!on.miss)return e.miss;const m=noteOf(e);if(e.miss!=null&&e.miss<.12&&e.stun>0&&!m.ms){m.ms=1;m.mt=0}
 if(!m.ms)return e.miss;if(!(e.stun>0)||e.fall!=null||e.dive!=null){m.ms=0;return e.miss!=null&&e.miss<.4?e.miss:null}
 m.mt+=ANIM_DT;return e.stun<.16?.5-e.stun*1.5625:Math.min(.25,m.mt*1.3)}
/* where the ball sits on the man just drawn, in game units on the canvas (x, y) */
const memo={};const sol=(p,ph)=>memo[p+ph]||(memo[p+ph]=PPSPR.solve(p,ph));
function spot(d){if(d.fb)return{x:d.x+(d.fb.bk?3.1:1.7)*SC,y:d.y-10.2*SC,a:d.fb.bk?-1.2:-.5};const s=sol(d.pose,d.ph),q=d.pose==='win'||d.pose==='winj'?{x:s.arms[0].w.x,y:s.arms[0].w.y-1.6}:d.pose==='thr0'?{x:s.arms[0].w.x-.2,y:s.arms[0].w.y-1}:d.pose==='run'||d.pose==='stand'||d.pose==='fst'||d.pose[0]==='j'?{x:s.sh.x+(s.hip.x-s.sh.x)*.52+1.75,y:s.sh.y+(s.hip.y-s.sh.y)*.52}:{x:(s.arms[0].w.x+s.arms[1].w.x)/2+.7,y:(s.arms[0].w.y+s.arms[1].w.y)/2-.2};
 let x=(q.x+s.tx)*SC*d.face,y=(q.y+s.ty)*SC;if(d.ang){const pv=5*SC,c=Math.cos(d.ang),n=Math.sin(d.ang),Y=y+pv;x=x*c-Y*n;y=(q.x+s.tx)*SC*d.face*n+Y*c-pv}
 return{x:d.x+d.ox+x,y:d.y-(d.jump||0)+y,a:(d.pose==='run'||d.pose==='stand'||d.pose==='fst'||d.pose[0]==='j'?-.5:-.15)*d.face+(d.ang||0)}}
/* a ball in the hands: the same ball, a little smaller, no shadow of its own */
function small(x,y,a){const c=FX;figUnits();c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#8a4b1f';c.beginPath();c.ellipse(0,0,3,1.95,0,0,7);c.fill();c.strokeStyle='#5a2d10';c.lineWidth=.5;c.stroke();c.strokeStyle='#fff';c.lineWidth=.5;c.beginPath();c.moveTo(-1.1,-.1);c.lineTo(1.1,-.1);c.stroke();c.restore();FX.setTransform(1,0,0,1,0,0)}
const key=()=>HL.rp?HL.rp.L[HL.rp.i]:G.play;
/* online, on the phone that watches: only the spots of the men and the ball come over, so who has the ball is read from where it is (curBall: half a yard before a man of the offense, behind a man of the defense) */
function watched(){const b=G.bp,at=(e,o)=>Math.abs(b.x-e.x-o)<.32&&Math.abs(b.y-e.y)<.32,h=B.h,end=G.play.phase!=='lv';let n=null;if(end)return h||(B.th&&!B.fr&&!fx.some(f=>f.t==='INCOMPLETE')&&(G.recs.find(e=>at(e,.5))||G.defs.find(e=>at(e,-.5)))||null);if(b.z<.05){if(h&&at(h,h.side===G.qb.side?.5:-.5)){B.gap=0;return h}
  n=[G.qb,...G.recs].find(e=>e!==h&&!(B.th&&e===G.qb)&&at(e,.5))||G.defs.find(e=>e!==h&&at(e,-.5))||null}
 B.sn=n&&n===B.nx?(B.sn||0)+ANIM_DT:0;B.nx=n;if(n&&(!B.th||B.sn>.05)){B.gap=0;return n}   /* after a throw he must keep it a moment: a ball that lands beside a man is not caught */
 B.gap=(B.gap||0)+ANIM_DT;if(h&&(b.z>.04||B.gap>.08)){B.th=1;B.air=0;return null}if(!h&&B.th)B.air+=ANIM_DT;return h||null}
const holder=p=>!p?null:G.lv?watched():p.phase==='back'||p.phase==='jet'?G.qb:p.phase==='run'?p.runner:p.phase==='ret'&&p.ret?p.ret.car:p.phase==='done'?(p.hd||(B.k===key()?B.h:null)):null;
/* the ball's own notes: B.h who has it, B.at where it was drawn last (yd, and px over the grass), B.go the way from one man to the next, B.fr loose after a pass that nobody caught */
function pxLook(){const p=G.play,k=key();if(!p||G.mode==='kick'||G.mode==='presnap'||G.lvPre||(G.lv||LV.on)&&!on.watch){B={k:null};return null}
 if(B.k!==k)B={k,at:G.play.phase==='back'||G.play.phase==='run'||G.play.phase==='jet'||G.lv?{x:G.los,y:20+BD(),h:4}:null,h:null,t:p.t||0};
 const h=holder(p);if(h&&h!==B.h){const a=B.at,d=a?Math.hypot(a.x-h.x,a.y-h.y):0;B.go=on.pass&&a&&d<9?{x:a.x,y:a.y,h:a.h,t:0,d:clamp(d/SNAP,.05,.3)}:null;
  if(B.go&&!B.h&&!B.th&&!HL.rp&&(p.phase==='run'||p.phase==='lv')&&h!==G.qb&&h.side===G.qb.side&&!(G.rn&&G.rn.k==='wing')){B.go.q=1;B.go.d=.34}}   /* a run: from the center to the QB, and from his hands to the back */
 B.h=h;return p}
const back=(X,Y,gy)=>({x:FLIP?cam.x+(W-X)/YD:X/YD+cam.x,y:(gy-FT)/YU,h:gy-Y});
function drawn(e,d){if(KO){if(KO.got&&e===KO.w){const s=spot(d);small(s.x,s.y,s.a);KO.at=1}return}if(K&&e===K.ret){B.kh=spot(d);return}if(!on.hand||!G.play||!FX||B.h!==e||B.k!==key())return;const s=spot(d),gy=d.y;d={s,gy};B.hand=d;
 if(B.go&&B.go.t<B.go.d)return;   /* still on its way: PXL.ball draws it, over everybody */
 B.go=null;small(s.x,s.y,s.a);B.at=back(s.x,s.y,gy);B.done=1}
/* two men on the very same spot (a defender who covers a receiver runs IN him: the game puts him there) are drawn next to each other, each at most about half a yard aside. Not in a block or a tackle; beside the man with the ball only the other one moves over. The side stays the same as long as they are together */
const WIDE=8;
const AP={n:0,e:[],m:[]};
function apart(){const p=G.play,lv=on.apart&&G.mode==='live'&&p&&p.phase!=='done';if(!lv&&(!AP.n||p&&p.phase==='done'&&on.apart))return;AP.n=lv?1:0;const c=p&&(p.runner||p.ret&&p.ret.car)||B.h,E=AP.e,M=AP.m,f=Math.min(1,ANIM_DT*12);let n=0;
 for(const g of[G.recs,G.defs,G.ol])for(const e of g){const m=noteOf(e);m.aim=0;m.car=e===c;m.in=lv&&!e.lock&&e.fall==null&&e.dive==null&&e.miss==null&&!(e.stun>0);E[n]=e;M[n++]=m}
 if(lv)for(let i=0;i<n;i++)if(M[i].in){const a=E[i];for(let j=i+1;j<n;j++){const b=E[j],dy=Math.abs(b.y-a.y)*YU;if(dy>=6)continue;const dx=(b.x-a.x)*YD,ax=Math.abs(dx),m=M[j];if(ax>=WIDE||!m.in)continue;
   if(m.pw!==a||ax>5)m.sd=dx?Math.sign(dx):b.side===G.qb.side?-1:1;m.pw=a;const q=(WIDE-m.sd*dx)/2*(dy<3?1:2-dy/3);if(m.car)M[i].aim-=m.sd*q*1.7;else if(M[i].car)m.aim+=m.sd*q*1.7;else{M[i].aim-=m.sd*q;m.aim+=m.sd*q}}}
 for(let i=0;i<n;i++){const m=M[i];if(!m.aim&&!m.ap)continue;const t=clamp(m.aim,-7,7)/YD;m.ap=(m.ap||0)+(t-(m.ap||0))*f;if(Math.abs(m.ap)<.005)m.ap=0;else AP.n=1}}
/* before the men: who has it now */
function pxStart(){if(on.idle&&G.mode==='presnap'){if(IT%2<ANIM_DT)IR=RM();IT+=ANIM_DT}B.done=0;B.hand=null;if(KO)return;try{if(HL.rp)rewind();else pxNote()}catch(e){quiet('pxl:tape',e)}if(on.hand)try{pxLook();swat();oops();pxFirst();joy();walk();apart();if(PU.p)PU.p===key()?PU.t+=ANIM_DT:PU={p:null}}catch(e){quiet('pxl:start',e)}}
function lift(t){const p=G.play,b=p&&p.ball;if(!on.air||!on.hand||!b)return 0;if(!b.dur)return HANDS-3;   /* a replay holds only where the ball was */
 const u=clamp((t-(p.t-b.t))/b.dur,0,1),h0=B.h0==null?HANDS:B.h0;return h0+((on.reach&&p.it?15:HANDS)-h0)*u-3}
function pxBall(){if(KO&&FX){koBall();return true}if(K&&FX){kball();return true}if(!on.hand||!FX||!G.play||B.k==null||B.k!==key())return false;const p=G.play,dt=ANIM_DT;
 if(B.done)return true;
 if(B.hand&&B.go){const g=B.go,s=B.hand.s;g.t+=dt;if(g.q&&g.t>=g.d*.5){const q=G.qb;g.q=0;g.x=q.x+.55;g.y=q.y;g.h=HANDS;g.t=0;g.d*=.5}
  if(g.q){const u=g.t/g.d*2,q=G.qb,x=sx(g.x+(q.x+.55-g.x)*u),y=sy(g.y+(q.y-g.y)*u),h=g.h+(HANDS-g.h)*u+Math.sin(Math.PI*u)*2;figUnits();PPSPR.ball(FX,x,y,(h-3)/5);FX.setTransform(1,0,0,1,0,0);B.at=back(x,y-h,y);return true}
  const u=Math.min(1,g.t/g.d),x0=sx(g.x),y0=sy(g.y),h1=B.hand.gy-s.y,x=x0+(s.x-x0)*u,y=y0+(B.hand.gy-y0)*u,h=g.h+(h1-g.h)*u+Math.sin(Math.PI*u)*g.d*9;
  figUnits();PPSPR.ball(FX,x,y,(h-3)/5);FX.setTransform(1,0,0,1,0,0);B.at=back(x,y-h,y);if(u>=1)B.go=null;return true}
 if(p.phase==='air'&&p.ball&&on.air){const b=p.ball,rp=!b.dur,u=rp?1:clamp(b.t/b.dur,0,1);if(rp){B.th=b;B.ax=B.ay=0}else if(B.th!==b){B.th=b;B.h0=on.throw?18:B.at?B.at.h:HANDS;B.ax=B.at?B.at.x-b.sx:0;B.ay=B.at?B.at.y-b.sy:0;if(Math.hypot(B.ax,B.ay)>2)B.ax=B.ay=0}
  const w=Math.max(0,1-u*3),x=b.x+B.ax*w,y=b.y+B.ay*w,L=lift(p.t);figUnits();TRL.draw(FX,q=>({x:sx(q.x),y:sy(q.y)-3-q.z*5-lift(q.t),w:2.4}));PPSPR.ball(FX,sx(x),sy(y),(b.z||0)+L/5);FX.setTransform(1,0,0,1,0,0);
  B.at={x,y,h:3+(b.z||0)*5+L};if(rp)return true;const dx=p.land.x-b.sx,dy=p.land.y-b.sy,n=Math.hypot(dx,dy)||1,v=Math.min(9,n/b.dur*.3);B.v={x:dx/n*v,y:dy/n*v};return true}
 if(p.phase==='lv'&&!B.h&&B.at){if(!B.th)return false;const b=G.bp,L=HANDS-3;figUnits();TRL.draw(FX,()=>null);PPSPR.ball(FX,sx(b.x),sy(b.y),(b.z||0)+L/5);FX.setTransform(1,0,0,1,0,0);B.at={x:b.x,y:b.y,h:3+(b.z||0)*5+L};return true}
 if(p.phase==='done'&&!B.h&&B.at&&B.th&&on.air){B.v=B.v||{x:0,y:0};   /* nobody caught it: it falls, hops twice and lies there */
  const f=B.fr||(B.fr={x:B.at.x,y:B.at.y,h:B.at.h,vh:8,n:0});if(dt>0&&f.n<4){f.vh-=170*dt;f.h+=f.vh*dt;f.x+=B.v.x*dt;f.y+=B.v.y*dt;if(f.h<2){f.h=2;f.n++;f.vh=Math.abs(f.vh)*.45;B.v.x*=.5;B.v.y*=.5;if(f.vh<9)f.n=4}}
  figUnits();TRL.draw(FX,()=>null);PPSPR.ball(FX,sx(f.x),sy(f.y),(f.h-3)/5);FX.setTransform(1,0,0,1,0,0);return true}
 return false}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PXL})}catch(e){quiet('pxl:start',e)}});
return{on,koG,fall,tape,tail,extra,round,miss,pose,turn,drop,ahead,aheadR,legs,drawn,start:pxStart,ball:pxBall,lift,b:()=>B}})();
