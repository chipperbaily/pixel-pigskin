
/* ---------- play designer: the playbook screen ----------
   A play = {name, p:[4 x {x,y,t,d,f}]} for WR1, WR2, WR3 and the RB.
   x,y are the alignment (x in yards from the line of scrimmage, negative = behind it; y is the
   field width 0..40). t is a route type from the route tree, d its depth, f = 1 flips the break
   direction. Plays live in S.plays and save with the franchise.
   routePath(spec,x,y) turns a spec into game-ready points, the hook for play calling later. */
const RT=[
 {t:'flat',n:1,l:'FLAT',d:10},{t:'slant',n:2,l:'SLANT',d:9},{t:'comeback',n:3,l:'COMEBACK',d:14},
 {t:'curl',n:4,l:'CURL',d:10},{t:'out',n:5,l:'OUT',d:10},{t:'in',n:6,l:'IN',d:10},
 {t:'corner',n:7,l:'CORNER',d:12},{t:'post',n:8,l:'POST',d:12},{t:'go',n:9,l:'GO',d:22},
 {t:'hitch',n:0,l:'HITCH',d:6},{t:'opt',n:'O',l:'OPTION',d:5},{t:'sluggo',n:'L',l:'SLUGGO',d:22},{t:'stgo',n:'U',l:'STUTTER-GO',d:22},{t:'outup',n:'K',l:'OUT-AND-UP',d:22},{t:'block',n:'B',l:'BLOCK',d:0}];   /* v4.18: the double moves (keys L, U, K) */   /* v4.09: OPTION (ors.js) */
const RTD={};for(const r of RT)RTD[r.t]=r;
RTD.run={t:'run',n:'R',l:'RUN',d:0};   /* v3.20: the ball carrier's route on a RUN play (not in RT, so the designer's route grid never offers it) */
const RUN_UP=4,PL=['WR 1','WR 2','WR 3','RB','TE'],DSC=12.4,DX=x=>(x+10)*DSC,PSPD=6.8;
let MAXP=120;   /* v3.04: 120 (was 80 from v2.84, 40 before). v2.53: let, because the one playbook (pbk.js) can hold more plays than 40 after the merge */
const DS={on:false,i:0,sel:0,drag:null,prev:null,ts:0,ents:null};
const curPlay=()=>S.plays[DS.i];

/* route tree -> points. Break direction: "outside" is toward the nearest sideline, FLIP reverses it */
/* #706 (owner, Dec 29: 'the receivers are just running out of bounds'): a route is drawn and run inside the field. E = the farthest x a route may use (RT_IN, 2 yd inside the back line; undefined = no end line, the
   design board and the book). A route that would pass E keeps its shape on the yards there are: a post or corner breaks sooner (RTF.brk of the room), every other stem is pressed together past half the room, so men at different
   depths stay at different depths; a deep route from outside becomes a FADE to the back corner, from inside he goes straight up and then along the back line toward his side (#762: he stopped there). One that fits is untouched (a stem: one that breaks in the front half of the room). */
const RT_IN=108,RTF={brk:.42,min:3.5,side:14,fade:4.5,half:.5,deep:.8},RTF_ST=new Set(['hitch','curl','comeback','out','in','opt']);
function rtFit(sp,x,y,E){const D=sp.d,rm=E-x-1,h=Math.max(1.6,rm*RTF.half),k=rm*RTF.deep-h,f=d=>d<=h?d:h+k*(1-Math.exp(-(d-h)/k)),o=(y<20?-1:1)*(sp.f?-1:1),pts=[];let cont=false,px=x,py=y;
 const add=(dx,dy)=>{px+=dx;py=clamp(py+dy,2,38);pts.push({x:px,y:py})},b=Math.min(D,Math.max(RTF.min,rm*RTF.brk)),
  up=()=>{const s=y<20?-1:1;if(Math.abs(y-20)>=RTF.side){const w=E-.4-px;add(w*.4,0);add(w*.6,s*RTF.fade)}else{const w=E-1.6-px;add(w,0);add(0,s*5)}};
 switch(sp.t){
  case'go':up();break;
  case'sluggo':add(Math.min(2,rm*.2),0);add(Math.min(2.5,rm*.2),-o*1.6);up();break;
  case'stgo':add(Math.min(5,rm*.4),0);add(-.7,0);up();break;
  case'outup':add(Math.min(5,rm*.4),0);add(.5,o*3);up();break;
  case'post':case'corner':{add(b,0);const w=E-.4-px,c=sp.t==='corner';add(w,c?o*Math.max(5,w*9/8):-o*Math.max(5.5,w*1.3));if(!c)add(0,-o*3);break}
  case'hitch':add(f(D-(pxNew()?0:Math.min(0,sp.x))),0);add(-1.5,0);break;
  case'curl':add(f(D),0);add(-Math.min(3.5,f(D)*.4),-o*1.5);break;
  case'comeback':add(f(D),0);add(-Math.min(4.5,f(D)*.45),o*3);break;
  case'out':add(f(D),0);add(0,o*8);cont=py>2&&py<38;break;
  case'in':add(f(D),0);add(0,-o*12);cont=true;break;
  case'opt':add(f(D),0);if(typeof OPT_ON!=='undefined'&&!OPT_ON)add(-1.5,0);break;
  case'slant':{add(2,0);const w=Math.min(D*.8,E-.4-px);add(w,-o*D*.5);add(0,-o*3);break}
  default:return null}
 return{pts,cont}}
const rtRn=p=>p.run||(p.scr?{scr:1}:null);   /* #761: what routePath needs to know of the play: a run, or a screen */
function routePath(sp,x,y,rn,E){
 if(E!=null){const q=routePath(sp,x,y,rn),n=q.pts.length,a=n&&q.pts[n-1],b=n>1?q.pts[n-2]:{x,y};   /* 5 more yards for a man who keeps going (the arrow) */
  if(n&&(RTF_ST.has(sp.t)&&sp.d>(E-x-1)*RTF.half||Math.max(...q.pts.map(p=>p.x),q.cont&&a.x-b.x>.5?a.x+5*(a.x-b.x)/(Math.hypot(a.x-b.x,a.y-b.y)||1):a.x)>E))return rtFit(sp,x,y,E)||q;return q}
 const D=sp.d,o=(y<20?-1:1)*(sp.f?-1:1),pts=[];let cont=true,px=x,py=y;
 const add=(dx,dy)=>{px+=dx;py=clamp(py+dy,2,38);pts.push({x:px,y:py})};
 switch(sp.t){
  case'go':if(sp.b!=null&&!pxNew()){add(4,0);add(8,o*sp.b);add(Math.max(2,D-12),0)}else add(D,0);break;   /* #855: b = he bends b yd to his sideline (minus: to the middle) between 4 and 12 yd, then up; on PIXEL only, GRIDIRON's pack runs its own */
  case'sluggo':add(2,0);add(2.5,-o*1.6);add(D,o*1.6);break;   /* v4.18: double moves (dm.js): a slant fake, then up */
  case'stgo':add(5,0);add(-.7,0);add(D,0);break;   /* stutter-go: a hitch fake (he chops back), then up */
  case'outup':add(5,0);add(.5,o*3);add(D,0);break;   /* out-and-up: an out fake, then up */
  case'flat':   /* #761: 2 yd past the line, out toward the sideline, and there he settles; close to the goal he goes over the goal line. On a screen he turns up the field as before */
   if(rn&&rn.scr){add(1.5,0);add(1.5,o*D);break}
   {const l0=x-sp.x,fx=l0+(l0>=93?Math.max(2,101-l0):2);add(1.5,0);pts.push({x:fx,y:py=o<0?Math.min(y,Math.max(4,py-D)):Math.max(y,Math.min(40-4,py+D))});const e=o<0?4:40-4;if(Math.abs(e-py)>.5)pts.push({x:fx,y:e})}cont=false;break;
  case'slant':add(2,0);add(D*.8,-o*D*.5);break;
  case'hitch':add(D-(pxNew()?0:Math.min(0,sp.x)),0);add(-1.5,0);cont=false;break;   /* #893: a hitch's depth counts from the LINE, not from the man (a back 5 yd deep stopped 2.5 yd behind the line); on PIXEL only, GRIDIRON's pack runs its own */
  case'opt':if(typeof OPT_ON!=='undefined'&&!OPT_ON){add(D+1,0);add(-1.5,0)}else add(D,0);cont=false;break;   /* v4.09: an OPTION route: the stem; the read happens on the field (ors.js). Off: a hitch at d+1 */
  case'curl':add(D,0);add(-3.5,-o*1.5);cont=false;break;
  case'comeback':add(D,0);add(-4.5,o*3);cont=false;break;
  case'out':add(D,0);add(0,o*8);if(py<=2||py>=38)cont=false;break;   /* v4.37 (Bots #92): at the sideline he stops, instead of drifting out of bounds */
  case'in':add(D,0);add(0,-o*12);break;
  case'corner':add(D,0);add(8,o*9);if(py<=2||py>=38)cont=false;break;   /* v4.37: the same at the sideline */
  case'post':add(D,0);add(10,-o*6);break;
  case'run':if(rn&&rn.h){const hx=x-sp.x+rn.h[0],hy=clamp(20+rn.h[1],2,38);pts.push({x:hx,y:hy},{x:hx+RUN_UP,y:hy})}else cont=false;break;   /* v3.20: a RUN carrier: the hole (los + h[0], the ball's y + h[1]) and then RUN_UP yards upfield; thumbnails pass the play's run field (rn), the game overrides the points with the real hole (pc.js setRoutes) */
  default:cont=false}
 return{pts,cont}}
/* a saved play as the game would use it for receiver i with the line of scrimmage at los (GRIDIRON's pack makes its own routes from the names) */
const rtEnd=()=>typeof penOn==='function'&&penOn()?undefined:RT_IN;
function playToRoute(play,i,los){const s=play.p[i],r=routePath(s,los+s.x,s.y,rtRn(play),rtEnd());return{x:los+s.x,y:s.y,path:r.pts,cont:r.cont,route:s.t}}

/* v3.06: HASH STARTS. hashDy(play,bd) = how far each of the five receivers moves in y when the ball is bd yards off the middle: the whole set shifts by bd, then the short side is squeezed: nobody closer than 2.5 yards to a sideline (y 2.5 to 37.5) and nobody closer than 1.5 yards to another receiver (the designer's own spacing, legal()), pushed apart in the play's own left to right order. playToRouteDy builds the route from the play's OWN y (so out, flat, slant and the rest keep the side they were drawn with) and moves the whole route by dy. bd 0 never comes here (setRoutes uses playToRoute). */
function hashDy(play,bd){
 const lo=2.5,hi=37.5,xs=play.p.map(s=>s.x),y0=play.p.map(s=>s.y),ys=y0.map(y=>clamp(y+bd,lo,hi)),ord=y0.map((y,i)=>i).sort((a,b)=>y0[a]-y0[b]||a-b);
 for(let it=0;it<80;it++){let moved=false;
  for(let a=0;a<5;a++)for(let b=a+1;b<5;b++){const i=ord[a],j=ord[b],dx=xs[i]-xs[j],need=Math.sqrt(Math.max(0,2.25-dx*dx));
   if(need<=0)continue;const gap=need+.001-(ys[j]-ys[i]);   /* i is the lower y of the two in the play's own order */
   if(gap>0){moved=true;let a1=ys[i]-gap/2,b1=ys[j]+gap/2;if(a1<lo){b1+=lo-a1;a1=lo}if(b1>hi){a1-=b1-hi;b1=hi}ys[i]=clamp(a1,lo,hi);ys[j]=clamp(b1,lo,hi)}}
  if(!moved)break}
 return ys.map((y,i)=>Math.round(y*1000)/1000-y0[i])}
function playToRouteDy(play,i,los,dy,bd){const s=play.p[i],r=routePath(s,los+s.x,s.y,rtRn(play),rtEnd());
 /* #855: men who fan out (b) keep the drawn yards between their lanes; near the sideline all of them give the same way */
 if(s.b!=null&&bd&&r.pts.length===3&&s.t==='go'&&!pxNew()){const o=s.y<20?-1:1,L=play.p.filter(q=>q.b!=null).map(q=>q.y+o*q.b),sh=o>0?Math.min(bd,37-Math.max(...L)):Math.max(bd,3-Math.min(...L)),y=s.y+o*s.b+sh;
  return{x:los+s.x,y:s.y+dy,path:r.pts.map((p,k)=>({x:p.x,y:k?y:s.y+dy})),cont:r.cont,route:s.t}}
 return{x:los+s.x,y:s.y+dy,path:r.pts.map(p=>({x:p.x,y:clamp(p.y+dy,2,38)})),cont:r.cont,route:s.t}}

const mkSpec=(t,x,y)=>({x,y,t,d:RTD[t].d,f:0});
const BASE=[[-1,5],[-1,35],[-1,28],[-5,15.5],[-1,11]];
/* an entry of a play is a route type, or [type, depth, flip] */
const mkPlay=(name,a)=>({name,p:a.map((e,i)=>{const[t,d,f]=Array.isArray(e)?e:[e];const s=mkSpec(t,BASE[i][0],BASE[i][1]);if(d)s.d=d;if(f)s.f=1;return s})});
const seedPlays=()=>[];   /* v3.05: a new book starts as the 59 library plays only (fixPlays adds them); no extra starter plays */
/* plays saved before the tight end was added get a TE curl */
function fixPlays(){if(!Array.isArray(S.plays))return;let ch=0;for(const p of S.plays)while(p.p.length<5){p.p.push(mkSpec('curl',BASE[4][0],BASE[4][1]));ch=1}
 /* v3.05: the library is the 59 plays. Every book below libv 4 gets each library play it lacks, BY NAME, in library order, while there is room (MAXP); nothing is removed or changed, a play the player edited keeps his version. v1.43/v1.59: names already there are skipped. */
 if((S.libv||0)<4){for(const q of NFLC)if(!S.plays.some(p=>p.name===q.name)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=4;ch=1}
 /* v3.14: libv 5 = the tidy (pbTidy, below NFLC): the 20 old library plays and the old starters go if the player never edited them; the book becomes the 59 in library order, then his own plays */
 if((S.libv||0)<5){pbTidy(S.plays);S.libv=5;ch=1}
 /* v3.15: libv 6 = the 3 MAX PROTECT plays (library plays 60-62): each one the book lacks is added BY NAME at the end while there is room (MAXP); nothing removed or changed, an edited play keeps his version, a book that deleted them gets them back once */
 if((S.libv||0)<6){for(const q of NFLC.slice(59))if(!S.plays.some(p=>p.name===q.name)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=6;ch=1}
 /* v3.20: libv 7 = the 6 RUN and PLAY ACTION plays (library plays 63-68): each one the book lacks is added BY NAME at the end while there is room (MAXP), in library order; nothing removed or changed, an edited play keeps his version, a book that deleted them gets them back once */
 if((S.libv||0)<7){for(const q of NFLC.slice(62))if(!S.plays.some(p=>p.name===q.name)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=7;ch=1}
/* v3.24: libv 8 = JET SWEEP's hole moves from [1,-14] (flat, 22 yards out) to [5,-6] (6 yards outside, 5 past the line: he angles upfield). A JET SWEEP in the book that is still exactly the play v3.20 shipped (OLDJET: same name, same spots, routes and run field) is replaced by the new library play, in place (same position, so S.call and favorites stay right); a renamed copy, a play with another name or a book without it is left alone. */
if((S.libv||0)<8){const q=NFLC.find(x=>x.name==='JET SWEEP');if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name==='JET SWEEP'&&pbLibSame(p,OLDJET))S.plays[i]=JSON.parse(JSON.stringify(q))}S.libv=8;ch=1}
/* v3.77: libv 9 = POWER and QB SNEAK (owner, Dec 11): each one the book lacks is added BY NAME at the end while there is room (MAXP); nothing removed or changed */
if((S.libv||0)<9){for(const nm of['POWER','QB SNEAK']){const q=NFLC.find(x=>x.name===nm);if(q&&!S.plays.some(p=>p.name===nm)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)))}S.libv=9;ch=1}
/* v3.81: libv 10 = READ OPTION (Bots chat, Dec 11): added BY NAME at the end while there is room (MAXP); nothing removed or changed */
if((S.libv||0)<10){const q=NFLC.find(x=>x.name==='READ OPTION');if(q&&!S.plays.some(p=>p.name==='READ OPTION')&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=10;ch=1}
/* v4.08: libv 11 = SINGLE WING, added BY NAME at the end while there is room (MAXP); nothing removed or changed */
/* v4.09: libv 12 = the three OPTION routes: a book's TRIPS STICK, EMPTY SPACING and STICK NOD that are still exactly the old library play (OLDOPT) become the new one; an edited one stays */
if((S.libv||0)<12){for(const nm of Object.keys(OLDOPT)){const q=NFLC.find(x=>x.name===nm);if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name===nm&&pbLibSame(p,OLDOPT[nm]))S.plays[i]=JSON.parse(JSON.stringify(q))}}S.libv=12;ch=1}
if((S.libv||0)<11){const q=NFLC.find(x=>x.name==='SINGLE WING');if(q&&!S.plays.some(p=>p.name==='SINGLE WING')&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=11;ch=1}
/* v4.18: libv 13 = the double moves, INSIDE ZONE, STRETCH and HAIL MARY: each one the book lacks is added BY NAME at the end while there is room (MAXP); nothing removed or changed */
if((S.libv||0)<13){for(const nm of DM_LIB){const q=NFLC.find(x=>x.name===nm);if(!q)continue;const o=OLDLIB.find(x=>x.name===nm);for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name===nm&&o&&pbSameP(p,o))S.plays[i]=JSON.parse(JSON.stringify(q))}if(!S.plays.some(p=>p.name===nm)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)))}S.libv=13;ch=1}   /* HAIL MARY and OUT AND UP were library plays before v3.05 (OLDLIB): an unedited old copy becomes the new play */
if((S.libv||0)<14){for(const o of OLD14){const q=NFLC.find(x=>x.name===o.name);if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name===o.name&&pbLibSame(p,o))S.plays[i]=JSON.parse(JSON.stringify(q))}}S.libv=14;ch=1}   /* v4.62: libv 14, see OLD14 */
/* v4.80 (Bots #180): libv 15 = the screen flag. Every play in the book named as one of the 5 library screens gets scr:1, edited or not (the RB check-release skips scr plays, p2.js); the flag stays on when the player edits the play. */
if((S.libv||0)<15){for(const p of S.plays)if(p&&SCR_PLAYS.includes(p.name))p.scr=1;S.libv=15;ch=1}
/* v4.93 (#208): libv 16 = the rollout plays SPRINT OUT, ROLL SMASH, BOOTLEG join the book when there is room */
if((S.libv||0)<16){for(const nm of['SPRINT OUT','ROLL SMASH','BOOTLEG']){const q=NFLC.find(x=>x.name===nm);if(q&&!S.plays.some(p=>p.name===nm)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)))}S.libv=16;ch=1}
/* #706: libv 17 = the eight red zone plays, each one the book lacks BY NAME at the end while there is room (MAXP); nothing removed or changed */
if((S.libv||0)<17){for(const nm of RZ_SET){const q=NFLC.find(x=>x.name===nm);if(q&&!S.plays.some(p=>p.name===nm)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)))}S.libv=17;ch=1}
/* #751: libv 18 = JET SWEEP goes around the end (the man starts beside the QB, the hole is at the line, 9 yd out). One in the book that is still exactly the play v3.24 to v6.44 shipped (OLDJET2) becomes the new one, in place; an edited one stays */
if((S.libv||0)<18){const q=NFLC.find(x=>x.name==='JET SWEEP');if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name==='JET SWEEP'&&pbLibSame(p,OLDJET2))S.plays[i]=JSON.parse(JSON.stringify(q))}S.libv=18;ch=1}
/* #855 (the owner, Dec 30): libv 19 = TIGHT VERTS fans out: the outer man bends 4 yd to the sideline, the inner one 4 yd to the middle. One in the book that he never changed becomes the new one; an edited one stays */
if((S.libv||0)<19){const q=NFLC.find(x=>x.name==='TIGHT VERTS');if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name==='TIGHT VERTS'&&pbLibSame(p,q))S.plays[i]=JSON.parse(JSON.stringify(q))}S.libv=19;ch=1}
 pbCallFix();
 if(ch)save()}
/* what the RANDOM call picks from: real NFL pass concepts, drawn with the route tree. Order is
   WR 1 (wide left), WR 2 (wide right), WR 3 (right slot), RB, TE (left, next to the tackle). */
/* v2.88: the library is stored as FULL plays, the same layout as a player's own play: {name, p:[ {x,y,t,d,f} x5 ]} for WR 1, WR 2, WR 3, RB, TE (this order). x = yards from the line (-1 to -9, negative = behind it), y = 0..40 across, t = route type, d = depth, f = 1 flips the break, a block is t:'block', d:0, f:0. mkPlay stays for the starter plays and the designer's NEW PLAY. */
const RZ_SET=new Set(['BACK LINE','STACK SPLIT','BACK SHOULDER','TE POP','SWITCH','RUB SLANT','BACK ANGLE','DOUBLE CROSS']);   /* #706 */
const SCR_PLAYS=['BUBBLE SCREEN','BUNCH SCREEN','2TE RB SCREEN','SPLIT SCREEN','WIDE SWING'];   /* v4.80 (#180): the screens: scr:1 below and libv 15 */
const NFLC=[
{name:'CORNER POST',ds:'Corner + post deep: beats Cover 3.',p:[{x:-1,y:5,t:'corner',d:14,f:0},{x:-1,y:35,t:'post',d:14,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:8,f:0}]},
{name:'TE SEAM',ds:'TE runs the deep middle; outs vs man.',p:[{x:-1,y:5,t:'out',d:8,f:0},{x:-1,y:35,t:'out',d:8,f:0},{x:-1,y:28,t:'curl',d:9,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:22,f:0}]},
{name:'DEEP CROSS',ds:'Deep crossers: good vs man coverage.',p:[{x:-1,y:5,t:'in',d:14,f:0},{x:-1,y:35,t:'in',d:10,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'WHEEL',ds:'RB wheel up the sideline: vs the blitz.',p:[{x:-1,y:5,t:'curl',d:10,f:0},{x:-1,y:35,t:'curl',d:10,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'go',d:16,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'DOUBLE POST',ds:'Two posts deep: beats Cover 3.',p:[{x:-1,y:5,t:'post',d:14,f:0},{x:-1,y:35,t:'post',d:14,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'CURL COMEBACK',ds:'Sideline comebacks: beats man.',p:[{x:-1,y:5,t:'curl',d:14,f:0},{x:-1,y:35,t:'comeback',d:16,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'out',d:6,f:0}]},
{name:'BUBBLE SCREEN',scr:1,ds:'Quick throw outside: beats a blitz.',p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'block',d:0,f:0},{x:-1,y:28,t:'flat',d:3,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'FLOOD',ds:'Flood one side: beats Cover 3.',p:[{x:-1,y:5,t:'post',d:12,f:0},{x:-1,y:35,t:'corner',d:14,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'flat',d:6,f:1},{x:-1,y:11,t:'in',d:5,f:0}]},
{name:'SAIL',ds:'Three levels outside: beats Cover 3.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'out',d:10,f:0},{x:-1,y:28,t:'corner',d:14,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'out',d:6,f:0}]},
{name:'SMASH',ds:'Corner + hitch: beats man coverage.',p:[{x:-1,y:5,t:'hitch',d:6,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'corner',d:12,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'corner',d:12,f:0}]},   /* v4.62 (Bots #161): the card says what it beats (man; it doesn't beat Cover 2) */
{name:'FOUR VERTS',ds:'Deep shots: beats Cover 3 and Cover 0.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'LEVELS',ds:'Two in-cuts: hits holes in a zone.',p:[{x:-1,y:5,t:'in',d:13,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'flat',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'DAGGER',ds:'Go clears it, dig behind: vs Cover 3.',p:[{x:-1,y:5,t:'curl',d:10,f:0},{x:-1,y:35,t:'in',d:15,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:18,f:0}]},
{name:'COMEBACKS',ds:'Comebacks outside: beats Cover 3.',p:[{x:-1,y:5,t:'comeback',d:16,f:0},{x:-1,y:35,t:'comeback',d:16,f:0},{x:-1,y:28,t:'comeback',d:14,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'MESH',ds:'Crossers: good vs man and the blitz.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'TRIPS SNAG',ds:'Quick snag triangle: beats Cover 3.',p:[{x:-1,y:4,t:'slant',d:9,f:0},{x:-1,y:37,t:'corner',d:14,f:0},{x:-2,y:33,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:29.5,t:'flat',d:6,f:0}]},
{name:'TRIPS FLOOD',ds:'Trips flood one side: beats Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:37,t:'corner',d:16,f:0},{x:-2,y:33,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:29.5,t:'flat',d:5,f:0}]},
{name:'TRIPS Y-CROSS',ds:'Deep crosser from trips: vs Cover 3.',p:[{x:-1,y:4,t:'in',d:5,f:0},{x:-1,y:37,t:'go',d:24,f:0},{x:-2,y:33,t:'curl',d:9,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:29.5,t:'in',d:16,f:0}]},
{name:'TRIPS STICK',ds:'Quick stick throws: beats the blitz.',p:[{x:-1,y:3,t:'go',d:22,f:0},{x:-1,y:37,t:'slant',d:9,f:0},{x:-2,y:7,t:'flat',d:6,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:10.5,t:'opt',d:5,f:0}]},   /* v4.09: the TE's stick is an OPTION route */
{name:'TRIPS WHEEL',ds:'Post + wheel deep: beats Cover 3.',p:[{x:-1,y:3,t:'post',d:16,f:0},{x:-1,y:37,t:'in',d:5,f:0},{x:-2,y:7,t:'go',d:18,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:10.5,t:'curl',d:10,f:0}]},
{name:'BUNCH MESH',ds:'Bunch rubs: beats man coverage.',p:[{x:-1,y:4,t:'in',d:6,f:0},{x:-1,y:33.5,t:'corner',d:13,f:0},{x:-3,y:31,t:'in',d:4,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:35.5,t:'flat',d:5,f:0}]},
{name:'BUNCH CORNER',ds:'Outside throws from a bunch: vs man.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:33.5,t:'out',d:16,f:0},{x:-3,y:31,t:'out',d:5,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-3,y:35.5,t:'corner',d:24,f:0}]},
{name:'BUNCH SCREEN',scr:1,ds:'Screen behind a bunch: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:33.5,t:'block',d:0,f:0},{x:-3,y:31,t:'flat',d:3,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-3,y:35.5,t:'block',d:0,f:0}]},
{name:'EMPTY SPACING',ds:'Five quick throws: beats the blitz.',p:[{x:-1,y:4,t:'stgo',d:22,f:0},{x:-1,y:37,t:'stgo',d:22,f:0},{x:-2,y:33,t:'curl',d:10,f:0},{x:-2,y:29.5,t:'opt',d:5,f:0},{x:-2,y:8.5,t:'curl',d:10,f:0}]},   /* v4.09: the slot's hitch is an OPTION route; v4.62 (Bots #161): the two outside hitches are hitch-and-go (stutter-go) */
{name:'EMPTY DIG',ds:'Deep dig in the middle: vs Cover 3.',p:[{x:-1,y:4,t:'in',d:15,f:0},{x:-1,y:37,t:'curl',d:10,f:0},{x:-2,y:33,t:'go',d:22,f:0},{x:-2,y:29.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'in',d:4,f:0}]},
{name:'EMPTY TOSSER',ds:'Slants + flats: quick vs the blitz.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:37,t:'slant',d:8,f:0},{x:-2,y:33,t:'slant',d:6,f:0},{x:-2,y:29.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'flat',d:4,f:0}]},
{name:'STACK SWITCH',ds:'Stack release, deep corner: vs man.',p:[{x:-1,y:7.5,t:'in',d:6,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:32,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:7.5,t:'corner',d:16,f:0}]},
{name:'STACK SHOT',ds:'Deep post + dig: beats Cover 3.',p:[{x:-1,y:7.5,t:'post',d:18,f:0},{x:-1,y:37,t:'in',d:16,f:0},{x:-2,y:32,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:7.5,t:'hitch',d:5,f:0}]},
{name:'HEAVY SHOT',ds:'Post + corner deep: beats Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:36,t:'corner',d:16,f:0},{x:-2,y:30.5,t:'in',d:8,f:0},{x:-8,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'curl',d:8,f:0}]},
{name:'HEAVY SEAMS',ds:'Two seams deep: beats Cover 0.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:36,t:'hitch',d:6,f:0},{x:-2,y:30.5,t:'go',d:20,f:0},{x:-8,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'go',d:20,f:0}]},
{name:'Y-OVER',ds:'TE crosses deep: the middle vs zone.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'corner',d:14,f:0},{x:-2,y:8.5,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:28.5,t:'in',d:14,f:0}]},
{name:'TE SHALLOW',ds:'Shallow crosser: good vs man.',p:[{x:-1,y:4,t:'in',d:14,f:0},{x:-1,y:37,t:'post',d:16,f:0},{x:-2,y:8.5,t:'flat',d:6,f:0},{x:-5,y:24.5,t:'hitch',d:4,f:0},{x:-1,y:28.5,t:'in',d:4,f:0}]},
{name:'SPREAD SPOT',ds:'Corners + hitches: beats man and the blitz.',p:[{x:-1,y:3.5,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:32.5,t:'corner',d:10,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'corner',d:10,f:0}]},
{name:'SPREAD MILLS',ds:'Post over a dig: hits the middle vs the blitz.',p:[{x:-1,y:3.5,t:'curl',d:12,f:0},{x:-1,y:37,t:'post',d:18,f:0},{x:-2,y:32.5,t:'in',d:12,f:0},{x:-5,y:15.5,t:'hitch',d:4,f:0},{x:-2,y:8.5,t:'flat',d:5,f:0}]},
{name:'STICK NOD',ds:'Two go routes, quick sticks: vs blitz.',p:[{x:-1,y:3.5,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:32.5,t:'opt',d:5,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'hitch',d:5,f:0}]},   /* v4.09: the trips-side slot reads (OPTION) */
{name:'2TE MESH',ds:'Short crossers: good vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'curl',d:12,f:0},{x:-1,y:28.5,t:'in',d:4,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:11.5,t:'in',d:6,f:0}]},
{name:'2TE POSTS',ds:'Four deep: beats Cover 0 and Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:37,t:'post',d:16,f:0},{x:-1,y:28.5,t:'go',d:20,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'go',d:20,f:0}]},
{name:'2TE RB SCREEN',scr:1,ds:'RB screen: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-1,y:28.5,t:'block',d:0,f:0},{x:-5,y:15.5,t:'flat',d:3,f:0},{x:-1,y:11.5,t:'block',d:0,f:0}]},
{name:'TIGHT CROSSERS',ds:'Crossers from a tight set: vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:32.5,t:'corner',d:14,f:0},{x:-2,y:30.5,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:28.5,t:'in',d:12,f:0}]},
{name:'TIGHT VERTS',ds:'Verticals from tight: deep vs Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:32.5,t:'go',d:24,f:0,b:4},{x:-2,y:30.5,t:'go',d:22,f:0,b:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'go',d:20,f:0,b:-4}]},
{name:'TIGHT RUBS',ds:'Quick rubs: beats man and the blitz.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:32.5,t:'hitch',d:5,f:0},{x:-2,y:30.5,t:'slant',d:6,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'flat',d:4,f:0}]},
{name:'BUNCH L HILO',ds:'High-low in the middle: vs zone.',p:[{x:-1,y:9.5,t:'out',d:6,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-3,y:7.5,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-2.5,y:11.5,t:'in',d:12,f:0}]},
{name:'BUNCH L SHOT',ds:'Deep shots from a bunch: vs Cover 3.',p:[{x:-1,y:9.5,t:'go',d:24,f:0},{x:-1,y:37,t:'in',d:10,f:0},{x:-3,y:7.5,t:'corner',d:16,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-2.5,y:11.5,t:'post',d:14,f:0}]},
{name:'TIGHT L OVER',ds:'Deep over route: the middle vs zone.',p:[{x:-1,y:7.5,t:'go',d:24,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-2,y:9.5,t:'in',d:6,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:11.5,t:'in',d:14,f:0}]},
{name:'TIGHT L QUICKS',ds:'Quick slants from tight: vs the blitz.',p:[{x:-1,y:7.5,t:'slant',d:8,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:9.5,t:'slant',d:6,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'flat',d:4,f:0}]},
{name:'TWINS MILLS',ds:'Posts over digs: the middle of Cover 3.',p:[{x:-1,y:9,t:'post',d:16,f:0},{x:-1,y:31,t:'post',d:16,f:0},{x:-1,y:28.5,t:'in',d:10,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'in',d:10,f:0}]},
{name:'TWINS SWITCH',ds:'Outs under go routes: vs man.',p:[{x:-1,y:9,t:'go',d:22,f:0},{x:-1,y:31,t:'go',d:22,f:0},{x:-1,y:28.5,t:'out',d:8,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'out',d:8,f:0}]},
{name:'STACKS MESH',ds:'Mesh + corners: vs man coverage.',p:[{x:-1,y:9,t:'in',d:5,f:0},{x:-3,y:29,t:'corner',d:14,f:0},{x:-1,y:29,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-3,y:9,t:'corner',d:14,f:0}]},
{name:'STACKS VERTS',ds:'Two deep from stacks: beats Cover 0.',p:[{x:-1,y:9,t:'hitch',d:5,f:0},{x:-3,y:29,t:'go',d:22,f:0},{x:-1,y:29,t:'hitch',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-3,y:9,t:'go',d:22,f:0}]},
{name:'SPLIT FLARE',ds:'Curls + flats: safe short throws vs Cover 3.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:37,t:'curl',d:10,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'in',d:8,f:0}]},
{name:'SPLIT SEAMS',ds:'Three deep: beats Cover 3.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-5,y:15.5,t:'hitch',d:4,f:0},{x:-1,y:28.5,t:'go',d:18,f:0}]},
{name:'SPLIT SLANTS',ds:'Two slants: a fast throw vs the blitz.',p:[{x:-1,y:4,t:'slant',d:8,f:0},{x:-1,y:37,t:'slant',d:8,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'curl',d:8,f:0}]},
{name:'SPLIT SCREEN',scr:1,ds:'Split-back screen: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-5,y:15.5,t:'flat',d:3,f:0},{x:-1,y:11.5,t:'block',d:0,f:0}]},
{name:'WING CROSS',ds:'Crossers under a deep post: vs man.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:31,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'in',d:12,f:0}]},
{name:'WING FLAT',ds:'Flats + out: the sideline vs man.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:31,t:'flat',d:4,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'out',d:10,f:0}]},
{name:'DBL WING MESH',ds:'Double mesh: crossers vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-2,y:11.5,t:'in',d:5,f:0},{x:-2,y:31,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'corner',d:14,f:0}]},
{name:'DBL WING DEEP',ds:'Three deep from wings: vs Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-2,y:11.5,t:'go',d:20,f:0},{x:-2,y:31,t:'go',d:20,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'curl',d:8,f:0}]},
{name:'WIDE SWING',scr:1,ds:'RB swings outside: vs the blitz.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-4,y:30,t:'flat',d:5,f:0},{x:-4,y:10,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'in',d:10,f:0}]},
{name:'WIDE CROSS',ds:'Twin posts + crossers: vs Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-4,y:30,t:'in',d:6,f:0},{x:-4,y:10,t:'in',d:6,f:0},{x:-1,y:28.5,t:'go',d:18,f:0}]},
/* v3.15 MAX PROTECT (library plays 60-62; owner Dec 10: "te should be able to be included in max protect"): the back and/or the tight end stay in to block (7 or 6 blockers with the 5 linemen), see protT in df.js. They beat the blitz and 3rd-and-long pressure (longer sack clock) and lose to drop-8 and two-high zones (only 3-4 receivers against 7-8 droppers) and to quick-down short yardage (slow routes). Base alignment, so the defense meets nothing new. */
{name:'MAX POST DIG',ds:'Max protect: post + dig, time to throw vs the blitz.',p:[{x:-1,y:5,t:'post',d:18,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'in',d:14,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'MAX SHOT',ds:'Max protect: deep shots vs the blitz.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'corner',d:18,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'MAX LEVELS',ds:'Max protect: mid throws vs pressure.',p:[{x:-1,y:5,t:'in',d:14,f:0},{x:-1,y:35,t:'out',d:12,f:0},{x:-1,y:28,t:'curl',d:12,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:10,f:0}]},
/* v3.20 RUN PLAYS AND PLAY ACTION (library plays 63-68; owner, Dec 10: "add some more run plays"). run:{k,c,h}: k = dive | toss | draw | jet, c = the ball carrier's index (3 = RB, 2 = WR3), h = [dx, dy] the hole, dx yards past the line, dy from the ball's y (FLIP mirrors dy); the carrier's route is 'run'. pa:1 = a play-action pass (the QB fakes for PA_T, the linebackers and near safeties step up for PA_FREEZE, see p2.js). Base alignment; the defense meets nothing new. */
{name:'DIVE',ds:'Inside run: short yardage.',run:{k:'dive',c:3,h:[1,-2.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'TOSS',ds:'Outside run: gets to the edge.',run:{k:'toss',c:3,h:[0,-11]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'DRAW',ds:'Delayed run: beats a hard pass rush.',run:{k:'draw',c:3,h:[1,0]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'curl',d:12,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'curl',d:10,f:0}]},
{name:'JET SWEEP',ds:'Fast sweep to the edge: vs prevent.',run:{k:'jet',c:2,h:[1,-9]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-3.5,y:24,t:'run',d:0,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'PA POST',ds:'Fake run, then deep: vs run defenses.',pa:1,p:[{x:-1,y:5,t:'post',d:18,f:0},{x:-1,y:35,t:'curl',d:14,f:0},{x:-1,y:28,t:'in',d:12,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'PA SEAMS',ds:'Fake run, seams deep: vs run defenses.',pa:1,p:[{x:-1,y:5,t:'out',d:12,f:0},{x:-1,y:35,t:'out',d:12,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'POWER',ds:'Guard pulls and leads: vs bear fronts.',run:{k:'power',c:3,h:[1,-4.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-6.5,y:20,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'QB SNEAK',ds:'QB push behind center: 1 yard to go.',run:{k:'sneak',c:-1,h:[1,0]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:20,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'READ OPTION',ds:'QB reads the end: he crashes, keep it; he stays, give it.',run:{k:'read',c:3,h:[1,3]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:18.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},   /* v3.81: READ OPTION (libv 10) */
/* v4.08 SINGLE WING (owner, Dec 12; bulletin #43; libv 11). Strong side LEFT, where the library's TE stands (FLIP mirrors it): the QB is the tailback, 5 yd deep and 1 yd to the weak side,
   and takes a direct snap; the fullback (RB, 4 yd deep) and the blocking back (WR 2, behind the tackle-TE gap) lead off tackle with the backside guard pulling (as POWER);
   the TE and the wingback (WR 3, outside the TE) block down; WR 1 is the split end on the weak side, running a go. The QB carries (c -1). */
{name:'SINGLE WING',ds:'Direct snap to the tailback, two backs lead off tackle.',run:{k:'wing',c:-1,h:[1,-7.5]},p:[{x:-1,y:35,t:'go',d:22,f:0},{x:-2,y:12.5,t:'block',d:0,f:0},{x:-2,y:9,t:'block',d:0,f:0},{x:-4,y:19.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
/* v4.18 (#66): libv 13. nai:1 = not in the computer's picks yet (NFLR, DEFENSE ONLY, the brain) until Bots tunes them; sit:'end' = HAIL MARY, shown in the last 0:10 of a half (Build) */
{name:'SLUGGO',ds:'Slant fake, then deep: beats man and corners who jump the slant.',nai:1,p:[{x:-1,y:5,t:'sluggo',d:22,f:0},{x:-1,y:35,t:'sluggo',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'STUTTER GO',ds:'Hitch fake, then deep: beats man and squatting corners.',nai:1,p:[{x:-1,y:5,t:'stgo',d:22,f:0},{x:-1,y:35,t:'stgo',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'OUT AND UP',ds:'Out fake, then deep: beats corners who jump the out.',nai:1,p:[{x:-1,y:5,t:'outup',d:22,f:0},{x:-1,y:35,t:'outup',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'INSIDE ZONE',ds:'Inside run: hit the other inside gap.',nai:1,run:{k:'dive',c:3,h:[1,1.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'STRETCH',ds:'Outside run: quick to the edge.',nai:1,run:{k:'toss',c:3,h:[0,-7]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'HAIL MARY',ds:'Everyone deep: the last play of a half.',nai:1,sit:'end',p:[{x:-1,y:5,t:'go',d:24,f:0},{x:-1,y:35,t:'go',d:24,f:0},{x:-1,y:28,t:'go',d:24,f:0},{x:-5,y:15.5,t:'go',d:22,f:0},{x:-1,y:11,t:'go',d:24,f:0}]},
{name:'SPRINT OUT',ds:'QB sprints out, flat-out-corner: beats the blitz.',qp:{k:'roll',s:1},p:[{x:-1,y:5,t:'in',d:12,f:0},{x:-1,y:35,t:'corner',d:14,f:0},{x:-1,y:28,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:8,f:1},{x:-1,y:11,t:'go',d:18,f:0}]},   /* v4.93 (#208): rollouts; qp = the QB's path (p2.js ROLL / BOOT) */
{name:'ROLL SMASH',ds:'Roll out, hitch under a corner: beats the blitz and drop 8.',qp:{k:'roll',s:1},p:[{x:-1,y:5,t:'go',d:20,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'corner',d:12,f:0},{x:-5,y:15.5,t:'flat',d:8,f:1},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'BOOTLEG',ds:'Fake the run, QB boots the other way.',pa:1,qp:{k:'boot',s:1},p:[{x:-1,y:5,t:'in',d:15,f:0},{x:-1,y:35,t:'comeback',d:14,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:3,f:0}]},
/* #706 (owner, Dec 29: 'consider if we need just whole new plays for the red zone') THE RED ZONE SET, libv 17: drawn for the short field, offered inside the 10 only and first there (RZ_SET, pc.js); nai:1 = the computer does not call them.
   Measured on both engines: claude/pixel-pigskin-red-zone-set.md */
{name:'BACK LINE',ds:'TE along the back line, a man in front: vs zone.',nai:1,p:[{x:-1,y:4,t:'hitch',d:4,f:0},{x:-1,y:36,t:'corner',d:4,f:0},{x:-1,y:28,t:'in',d:4,f:0},{x:-5,y:24.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:11,f:0}]},
{name:'STACK SPLIT',ds:'Two pairs split in and out: beats man.',nai:1,p:[{x:-1,y:6,t:'slant',d:9,f:0},{x:-1,y:34,t:'slant',d:9,f:0},{x:-3,y:34,t:'corner',d:4,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-3,y:6,t:'corner',d:4,f:0}]},
{name:'BACK SHOULDER',ds:'Go deep, stop, turn to the sideline: beats man.',nai:1,p:[{x:-1,y:4,t:'comeback',d:12,f:0},{x:-1,y:36,t:'comeback',d:12,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:10,f:0}]},
{name:'TE POP',ds:'Fake run, TE pops up behind them: vs run defenses.',nai:1,pa:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:29,t:'flat',d:8,f:0},{x:-7,y:20.5,t:'block',d:0,f:0},{x:-1,y:11.5,t:'post',d:3,f:0}]},
{name:'SWITCH',ds:'Outside man in, inside man out: beats man.',nai:1,p:[{x:-1,y:4,t:'slant',d:9,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:32.5,t:'corner',d:4,f:0},{x:-5,y:15.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:9,f:0}]},
{name:'RUB SLANT',ds:'Slant behind a teammate: beats man.',nai:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:33,t:'flat',d:8,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'post',d:3,f:0}]},
{name:'BACK ANGLE',ds:'RB out, then up the middle: beats a slow linebacker.',nai:1,p:[{x:-1,y:5,t:'corner',d:4,f:0},{x:-1,y:35,t:'corner',d:4,f:0},{x:-1,y:28,t:'out',d:7,f:0},{x:-5,y:15.5,t:'slant',d:14,f:0},{x:-1,y:11,t:'out',d:7,f:0}]},
{name:'DOUBLE CROSS',ds:'Two men cross at two depths: beats man.',nai:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'corner',d:4,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:8,f:0}]}];
const OLDJET={name:'JET SWEEP',run:{k:'jet',c:2,h:[1,-14]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'run',d:0,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},   /* v3.24: the JET SWEEP v3.20 to v3.23 shipped */
 OLDJET2={name:'JET SWEEP',run:{k:'jet',c:2,h:[5,-6]},p:OLDJET.p};   /* #751: the one v3.24 to v6.44 shipped */
/* v4.09: the three plays as shipped before their OPTION routes (for libv 12) */
/* v5.04 (#200): ONE SOURCE for an offensive play's words: its own line (pcDs = the library ds, or the note on a play of your own). playLine = the card line
   ("Corner + post deep: beats Cover 3." -> "Beats Cover 3."), playBeats = what it beats ("Cover 3"). The play cards, BOOK, the play and concept windows and PLAY CALL's
   Beats line all read these two; the concept table (ofx.js) carries no beats text of its own any more. */
function playLine(p){let s=String(pcDs(p)||'').trim();const i=s.indexOf(':');if(i>0&&i<s.length-3)s=s.slice(i+1).trim();return s?s[0].toUpperCase()+s.slice(1):''}
function playBeats(p){const d=String(pcDs(p)||''),m=d.match(/\b(?:beats|vs\.?|against)\b\s*([^.]*)/i);if(m)return m[1].trim();
 const c=d.match(PLAY_TGT);return c?c[0].trim():''}   /* v5.05 (#221): a line that names its target another way ('the middle of Cover 3', 'holes in a zone') gives that name */
const PLAY_TGT=/\b(?:cover \d(?:\s+(?:and|or)\s+cover \d)?|man coverage|zones?|man|the blitz|blitz(?:es)?|drop 8|two-deep|one-high)\b/i;
const OLDOPT={'TRIPS STICK':{name:'TRIPS STICK',ds:'Quick stick throws: beats the blitz.',p:[{x:-1,y:3,t:'go',d:22,f:0},{x:-1,y:37,t:'slant',d:9,f:0},{x:-2,y:7,t:'flat',d:6,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:10.5,t:'hitch',d:5,f:0}]},
 'EMPTY SPACING':{name:'EMPTY SPACING',ds:'Five quick throws: beats the blitz.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:33,t:'curl',d:10,f:0},{x:-2,y:29.5,t:'hitch',d:5,f:0},{x:-2,y:8.5,t:'curl',d:10,f:0}]},
 'STICK NOD':{name:'STICK NOD',ds:'Two go routes, quick sticks: vs blitz.',p:[{x:-1,y:3.5,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:32.5,t:'hitch',d:5,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'hitch',d:5,f:0}]}};
const DM_LIB=['SLUGGO','STUTTER GO','OUT AND UP','INSIDE ZONE','STRETCH','HAIL MARY'];
/* v6.59 (#833, #839, the owner) NOT ON PIXEL FOR NOW: play -> the one that stands in for it there ('' = none). A play comes back by deleting its line here; one more goes by adding one. GRIDIRON keeps them all.
   The plays stay in the library, in every playbook and save, and an online snap of an older version still runs; on PIXEL nobody is offered one, suggested one or calls one. A play he changed himself is his and stays.
   Asked through pxOut(play or name) only: sitOk (pc.js) and penCallOk (penew.js) say no for it in a game, ofxHas (ofx.js) for the lists. A star, a call or a card that names one shows its twin (pxTwin, pxIdx), the save is not changed.
   The defenses' list is PX_DEF in df.js. */
const PX_OUT=new Map(Object.entries({
 'SINGLE WING':'','READ OPTION':'','POWER':'DIVE','INSIDE ZONE':'DIVE','TOSS':'STRETCH','JET SWEEP':'STRETCH',
 'BUBBLE SCREEN':'WIDE SWING','BUNCH SCREEN':'WIDE SWING','2TE RB SCREEN':'WIDE SWING','SPLIT SCREEN':'WIDE SWING',
 'STUTTER GO':'SLUGGO','TIGHT L OVER':'TIGHT CROSSERS','DEEP CROSS':'DOUBLE POST','DAGGER':'FOUR VERTS','TRIPS SNAG':'TRIPS STICK','BUNCH CORNER':'TRIPS FLOOD','STACK SHOT':'STICK NOD',
 'BUNCH L SHOT':'TIGHT VERTS','TRIPS Y-CROSS':'TRIPS WHEEL','MESH':'2TE MESH','CURL COMEBACK':'COMEBACKS','SAIL':'FLOOD','HEAVY SHOT':'MAX SHOT','STACKS MESH':'DBL WING MESH','TIGHT RUBS':'TIGHT L QUICKS',
 'STACK SWITCH':'','TWINS SWITCH':'','WHEEL':'','BUNCH MESH':''}));
/* a kind of run all of whose library plays are out (the read, the wing, the pulling guard, the jet man) is out with every copy a player made of it */
const PX_OUTK=new Set(NFLC.filter(p=>p.run&&NFLC.every(q=>!q.run||q.run.k!==p.run.k||PX_OUT.has(q.name))).map(p=>p.run.k));
const pxAll=()=>{PX_OUT.clear();PX_OUTK.clear()};   /* for the tests of the plays themselves */
/* does he play GRIDIRON: in a game what that game runs on (RANKED, online and DEFENSE ONLY are PIXEL), else the ENGINE he has set */
const pxNew=()=>{try{return G&&G.mode!=='over'?penOn():typeof n3Pick==='function'&&n3Pick()==='new'}catch(e){return false}};
const pxOut=p=>!!p&&(typeof p==='string'?PX_OUT.has(p):PX_OUT.has(p.name)&&!pbMine(p)||!!p.run&&PX_OUTK.has(p.run.k))&&!pxNew();
/* a name out of his book -> itself, its twin, or '' ; a book index -> the same, or -1 */
const pxIdx=i=>{const L=S&&S.plays,p=L&&L[i];if(!p)return-1;if(!pxOut(p))return i;const t=PX_OUT.get(p.name),j=t?L.findIndex(q=>q&&q.name===t):-1;return j>=0&&!pxOut(L[j])?j:-1};
const pxTwin=n=>{const i=S&&S.plays?S.plays.findIndex(p=>p&&p.name===n):-1;if(i<0)return n;const j=pxIdx(i);return j<0?'':S.plays[j].name};
const NFLR=NFLC.filter(q=>!q.run&&(!q.pa||q.qp)&&!q.nai);   /* v4.93 (#208): the 3 rollout plays (BOOTLEG too) are in the computer's book, one draw each */   /* v4.18: not the plays marked nai (new, not tuned for the computer yet) */   /* v3.20: the 62 pass plays, in library order: what RANDOM draws from and what DEFENSE ONLY's opponent calls (a seeded game with no run or play-action call plays as before) */
/* v3.14 THE TIDY (owner, Dec 10, 2026: "shouldn't that just be the 59"). OLDLIB = the 20 library plays that left the library in v3.05, word for word as v3.04 shipped them; OLDSEED = the old starter plays (v3.04 seedPlays) FOUR GOS, DEEP SHOTS and the starter versions of QUICK SLANTS and CURL FLAT. A play is "never edited" when its NAME is one of those and all five of its receivers match a shipped version of that name exactly (x, y, route type, depth and flip). pbTidy(list) takes those out of the book, in place, and puts the book in order: the 59 in library order (the player's own version if he edited one; a missing library play is added by name), then every other play (his own designs, edited old plays, anything odd) in the order it had. It is idempotent: a second run changes nothing. Never touches a route. Returns how many it removed. Runs from fixPlays (libv 5), and after a book arrives from the account, a RESTORE MINE, and a merge from an imported league. */
/* v4.62: libv 14 (Bots #161) = SMASH, SPREAD SPOT, TRIPS SNAG (card words) and EMPTY SPACING (outside hitch-and-go): a book's play that is still exactly the v4.61 library play (OLD14) becomes the new one; an edited one stays */
const OLD14=[{name:'SMASH',ds:'Corner + hitch: beats Cover 2.',p:[{x:-1,y:5,t:'hitch',d:6,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'corner',d:12,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'corner',d:12,f:0}]},{name:'TRIPS SNAG',ds:'Quick snag triangle: beats the blitz.',p:[{x:-1,y:4,t:'slant',d:9,f:0},{x:-1,y:37,t:'corner',d:14,f:0},{x:-2,y:33,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:29.5,t:'flat',d:6,f:0}]},{name:'SPREAD SPOT',ds:'Corners + hitches: beats Cover 2.',p:[{x:-1,y:3.5,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:32.5,t:'corner',d:10,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'corner',d:10,f:0}]},{name:'EMPTY SPACING',ds:'Five quick throws: beats the blitz.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:33,t:'curl',d:10,f:0},{x:-2,y:29.5,t:'opt',d:5,f:0},{x:-2,y:8.5,t:'curl',d:10,f:0}]}];   /* the v4.61 library copies, for libv 14 */
const OLDLIB=[
{name:'HAIL MARY',p:[{x:-1,y:5,t:'go',d:30,f:0},{x:-1,y:35,t:'go',d:30,f:0},{x:-1,y:28,t:'go',d:28,f:0},{x:-5,y:15.5,t:'go',d:22,f:0},{x:-1,y:11,t:'go',d:26,f:0}]},
{name:'STICK',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'flat',d:8,f:0},{x:-5,y:15.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'CURL FLAT',p:[{x:-1,y:5,t:'curl',d:12,f:0},{x:-1,y:35,t:'curl',d:12,f:0},{x:-1,y:28,t:'flat',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'flat',d:10,f:0}]},
{name:'YANKEE',p:[{x:-1,y:5,t:'post',d:14,f:0},{x:-1,y:35,t:'in',d:16,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:6,f:0}]},
{name:'QUICK SLANTS',p:[{x:-1,y:5,t:'slant',d:9,f:0},{x:-1,y:35,t:'slant',d:9,f:0},{x:-1,y:28,t:'slant',d:7,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'HITCHES',p:[{x:-1,y:5,t:'hitch',d:6,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'DRIVE',p:[{x:-1,y:5,t:'in',d:6,f:0},{x:-1,y:35,t:'in',d:12,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'SLANT AND GO',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'slant',d:8,f:0},{x:-1,y:28,t:'slant',d:8,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'TRIPS BUNCH',p:[{x:-1,y:5,t:'out',d:8,f:0},{x:-1,y:35,t:'slant',d:8,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'SCISSORS',p:[{x:-1,y:5,t:'post',d:14,f:0},{x:-1,y:35,t:'corner',d:14,f:0},{x:-1,y:28,t:'in',d:8,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'DRAGON',p:[{x:-1,y:5,t:'in',d:12,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:6,f:1},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'DOUBLE MOVE',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'comeback',d:14,f:0},{x:-1,y:28,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'SHALLOW',p:[{x:-1,y:5,t:'in',d:5,f:0},{x:-1,y:35,t:'in',d:5,f:0},{x:-1,y:28,t:'in',d:8,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'in',d:5,f:0}]},
{name:'OUT AND UP',p:[{x:-1,y:5,t:'out',d:8,f:0},{x:-1,y:35,t:'go',d:24,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'BOOT',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'flat',d:6,f:1},{x:-1,y:28,t:'in',d:10,f:0},{x:-5,y:15.5,t:'curl',d:6,f:0},{x:-1,y:11,t:'out',d:8,f:0}]},
{name:'TE SCREEN',p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'block',d:0,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'flat',d:3,f:0}]},
{name:'FADE STOP',p:[{x:-1,y:5,t:'go',d:16,f:0},{x:-1,y:35,t:'hitch',d:10,f:0},{x:-1,y:28,t:'go',d:16,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:8,f:0}]},
{name:'POST WHEEL',p:[{x:-1,y:5,t:'post',d:12,f:0},{x:-1,y:35,t:'curl',d:10,f:0},{x:-1,y:28,t:'go',d:16,f:0},{x:-5,y:15.5,t:'go',d:18,f:0},{x:-1,y:11,t:'out',d:8,f:0}]},
{name:'ALL CURLS',p:[{x:-1,y:5,t:'curl',d:12,f:0},{x:-1,y:35,t:'curl',d:12,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'curl',d:6,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'ALL OUTS',p:[{x:-1,y:5,t:'out',d:10,f:0},{x:-1,y:35,t:'out',d:10,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:11,t:'out',d:8,f:0}]}];
const OLDSEED=[mkPlay('QUICK SLANTS',['slant','slant','slant','flat','hitch']),mkPlay('FOUR GOS',['go','go','go','flat','go']),mkPlay('CURL FLAT',['curl','curl','out','flat','flat']),mkPlay('DEEP SHOTS',['post','corner','go','hitch','curl'])];
const PB_OLD='pixelPigskin.playbook.old';let PB_OLDW=false;   /* the book as it was before the first tidy: one key, kept for one more session, then dropped (pbRead) */
const pbSameP=(a,b)=>{if(!a||!b||!Array.isArray(a.p)||!Array.isArray(b.p)||a.p.length!==5||b.p.length!==5)return false;
 for(let i=0;i<5;i++){const x=a.p[i],y=b.p[i];if(!x||!y||x.t!==y.t||Math.abs(x.x-y.x)>1e-6||Math.abs(x.y-y.y)>1e-6||Math.abs((x.d||0)-(y.d||0))>1e-6||!!x.f!==!!y.f)return false}return true};
const pbIsOldShipped=p=>{if(!p||typeof p.name!=='string')return false;if(NFLC.some(q=>q.name===p.name))return false;return OLDLIB.some(q=>q.name===p.name&&pbSameP(p,q))||OLDSEED.some(q=>q.name===p.name&&pbSameP(p,q))};
function pbTidy(list,only){if(!Array.isArray(list))return 0;
 for(const p of list)if(p&&Array.isArray(p.p))while(p.p.length<5&&p.p.length>0)p.p.push(mkSpec('curl',BASE[4][0],BASE[4][1]));
 const old=list.slice(),drop=old.filter(pbIsOldShipped),keepMap=new Map();
 for(const q of NFLC){const h=old.find(p=>p&&p.name===q.name&&!drop.includes(p));keepMap.set(q.name,h||null)}
 const have=new Set(NFLC.map(q=>keepMap.get(q.name)).filter(Boolean)),rest=old.filter(p=>!drop.includes(p)&&!have.has(p));
 if(only){if(!drop.length||have.size<59)return 0;   /* a book that arrives (account, RESTORE MINE, import): only the old plays go, nothing is added or moved, and only when the 59 are all there (a book the player cut down on purpose is left alone) */
  const keep=old.filter(p=>!drop.includes(p));return pbTidyDo(list,old,keep,drop.length)}
 let room=Math.max(0,MAXP-have.size-rest.length);   /* a missing library play is added only while there is room (as v3.05) */
 const lib=[];for(const q of NFLC){const h=keepMap.get(q.name);if(h)lib.push(h);else if(room>0){room--;lib.push(JSON.parse(JSON.stringify(q)))}}
 const next=[...lib,...rest];
 return pbTidyDo(list,old,next,drop.length)}
/* v3.22 RESTORE (BOOK): pbLibRestore(list) puts every library play back to its shipped version (a play with the same name is replaced in place; a missing one is added, in library order, while there is room) and keeps every other play. pbRestore(list,name) restores just that one library play. Returns how many plays were replaced or added. Never touches the order of the player's own plays or S.call. */
const pbLibSame=(p,q)=>pbSameP(p,q)&&JSON.stringify(p.run||null)===JSON.stringify(q.run||null)&&!!p.pa===!!q.pa;
function pbLibRestore(list,name){if(!Array.isArray(list))return 0;let n=0;
 for(const q of NFLC){if(name&&q.name!==name)continue;const i=list.findIndex(p=>p&&p.name===q.name);
  if(i>=0&&!pbLibSame(list[i],q)){list[i]=JSON.parse(JSON.stringify(q));n++}}
 if(!name){const miss=NFLC.filter(q=>!list.some(p=>p&&p.name===q.name)).length,len=list.length;pbTidy(list);n+=Math.max(0,Math.min(miss,MAXP-len))}
 return n}
function pbTidyDo(list,old,next,n){
 if(next.length===old.length&&next.every((p,i)=>p===old[i]))return 0;
 if(n>0&&!lsGet(PB_OLD)){if(!lsSet(PB_OLD,JSON.stringify({v:1,t:Date.now(),libv:(typeof PBK!=='undefined'?PBK.libv:0)|0,plays:old})))return 0;PB_OLDW=true}   /* no backup, no cleanup: tried again next load */
 if(typeof PBK!=='undefined'&&!Array.isArray(PBK.on))PBK.on=old.map(p=>p&&p.name);   /* the order the saved calls were made in (see pbCallFix) */
 list.splice(0,list.length,...next);
 if(n>0&&typeof PBK!=='undefined')PBK.tidyN=(PBK.tidyN|0)+n;
 try{if(S&&S.plays===list)pbCallFix()}catch(e){quiet('pd:pbTidyDo',e)}
 return n}
/* a save's S.call is an index into the book; the tidy changes the order. S.callN is the NAME of the called play, written whenever a call is made; a call made before (no callN) is read through the order the book had at the first tidy (PBK.on). A call whose play is gone becomes RANDOM (-1). */
function pbCallFix(){if(!S||!Array.isArray(S.plays)||!(S.call>=0))return;
 let nm=S.callN;
 if(nm===undefined){if(!Array.isArray(PBK.on))return;nm=PBK.on[S.call]}
 else if(S.plays[S.call]&&S.plays[S.call].name===nm)return;
 const i=nm?S.plays.findIndex(p=>p&&p.name===nm):-1;
 if(i<0){S.call=-1;delete S.callN}else{S.call=i;S.callN=nm}}

function openDesigner(){
 if(S.lg){const _t=S.lg.teams[S.lg.me];S.uni=lgUni(_t)||defaultUni(_t.col)}else if(!S.uni)S.uni=defaultUni(myC());
 pbUse();   /* v2.53: the one playbook (pbk.js) */
 fixPlays();DS.i=clamp(DS.i,0,S.plays.length-1);DS.sel=0;DS.prev=null;DS.ts=0;DSG._d.pg=-1;DSG._d.box=false;
 DS.on=true;show('pd');dsPanel()}
function closeDesigner(){const bk=DS.bk;DS.bk=false;DS.on=false;DS.prev=null;if(bk&&S)openBook();else renderHub()} /* v2.03: opened from BOOK (DS.bk) -> BACK returns to BOOK; v2.05: the hub PLAYBOOK row opens BOOK, so the hub is only the fallback */

function legal(i,x,y){
 {const pl=curPlay();if(pl&&pl.run&&pl.run.k==='wing')return Math.hypot(x+6,y-21)>=1.2&&Math.hypot(x+6,y-19)>=1.2}   /* v4.08: SINGLE WING's spots (the blocking back and wingback tight to the line, the fullback by the deep tailback) are its own: a per-play exception, as v3.77 did for SNEAK and POWER */
 if(x>-2.5&&Math.abs(y-20)<7.5)return false;            /* the O-line box */
 {const pl=curPlay(),rn=pl&&pl.run,qx=rn&&rn.k==='sneak'?-1.2:-5;if(Math.hypot(x-qx,y-20)<(rn&&i===rn.c?1.4:1.8))return false}   /* the QB (v3.77: under center on a QB SNEAK; a run play's carrier may line up 1.5 yards behind him, the pistol of POWER) */
 return curPlay().p.every((s,j)=>j===i||Math.hypot(s.x-x,s.y-y)>=1.5)}

/* ----- the page is dsg.js (DSG.page) ----- */
const dsPanel=()=>DSG.page();
function dsEdit(){save();DS.prev=null;dsPanel()}
function setRoute(t){if(curPlay().run)return;const s=curPlay().p[DS.sel];if(s.t!==t){s.t=t;s.d=RTD[t].d}dsEdit()}
function dsDepth(n){const s=curPlay().p[DS.sel];if(s.t==='block'||curPlay().run)return;s.d=clamp(s.d+n,3,24);dsEdit()}
function dsFlip(){const s=curPlay().p[DS.sel];if(s.t==='block'||curPlay().run)return;s.f=s.f?0:1;dsEdit()}
function dsAct(b){
 try{const a=b.dataset.a;if(a==='new'||a==='copy')usgEdit(o=>usgInc(o.pb,'nw'));else if(b.dataset.t||a==='dm'||a==='dp'||a==='flip')usgEdit(o=>usgInc(o.pb,'ed'))}catch(e){quiet('pd:dsAct',e)}   /* v3.50 usage */
 const d=b.dataset,pl=S.plays;
 if(d.s!=null){DS.sel=+d.s;dsPanel()}
 else if(d.t)setRoute(d.t);
 else if(d.a==='back')closeDesigner();
 else if(d.a==='dm')dsDepth(-1);
 else if(d.a==='dp')dsDepth(1);
 else if(d.a==='flip')dsFlip();
 else if(d.a==='new'&&pl.length<MAXP){pl.push(mkPlay('PLAY '+(pl.length+1),['go','go','go','flat','curl']));DS.i=pl.length-1;DS.sel=0;dsEdit()}
 else if(d.a==='copy'&&pl.length<MAXP){const src=curPlay(),c=JSON.parse(JSON.stringify(src)),nm=new Set(pl.map(p=>p&&p.name));let k=2,t;do{t=(src.name.slice(0,12)+' '+k).slice(0,14);k++}while(nm.has(t)&&k<100);c.name=t;delete c.ud;pl.push(c);DS.i=pl.length-1;DS.sel=0;dsEdit()}   /* v4.35: a free name (COPY & EDIT's rule), and the designer stays on the copy */
 else if(d.a==='use'){S.call=DS.i;S.callN=(S.plays[DS.i]||{}).name;PC.nxt=S.callN||null;save();dsPanel()}   /* v3.18: the next snap starts with this play (a one-time pick) */
 else if(d.a==='prev'){DS.prev=DS.prev?null:{t:-.4};dsPanel()}}
function dsDel(){const pl=S.plays;if(pl.length<2)return;if(S.call===DS.i){S.call=-1;delete S.callN}else if(S.call>DS.i)S.call--;const gone=pl[DS.i].name;pl.splice(DS.i,1);favDrop(gone);DS.i=Math.min(DS.i,pl.length-1);DS.sel=0;dsEdit()}
$('pd').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&DS.on&&!b.disabled&&(b.dataset.a||b.dataset.t))dsAct(b)});
$('pd').addEventListener('input',e=>{if(DS.on&&e.target.id==='pdDs'){const v=e.target.value.replace(/[<>]/g,'').slice(0,40);if(v!==e.target.value)e.target.value=v;const p=curPlay();if(v.trim())p.ud=v;else delete p.ud;save();return}   /* v3.72: the optional note of a play of my own (40 characters) */
 if(!DS.on||e.target.id!=='pdName')return;
 const v=e.target.value.toUpperCase().replace(/[^A-Z0-9 \-]/g,'');if(v!==e.target.value)e.target.value=v;
 {const o=curPlay().name;curPlay().name=v||'UNNAMED';favRename(o,curPlay().name)}save()});
function dsKey(e){
 const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='SELECT')return;
 const k=e.key.toLowerCase();
 if(k==='escape')closeDesigner();
 else if(/^[1-9]$/.test(k))setRoute(RT[+k-1].t);
 else if(k==='0')setRoute('hitch');
 else if(k==='b')setRoute('block');
 else if(k==='o')setRoute('opt');else if(k==='l')setRoute('sluggo');else if(k==='u')setRoute('stgo');else if(k==='k')setRoute('outup');   /* v4.18 */
 else if(k==='tab'||k==='n'){DS.sel=(DS.sel+1)%5;dsPanel();e.preventDefault()}
 else if(k==='+'||k==='=')dsDepth(1);
 else if(k==='-')dsDepth(-1);
 else if(k==='f')dsFlip();
 else if(k===' '){DS.prev=DS.prev?null:{t:-.4};dsPanel();e.preventDefault()}}

/* ----- drawing ----- */
function dsPos(s,dist){
 const r=routePath(s,s.x,s.y,rtRn(curPlay())),P=[{x:s.x,y:s.y},...r.pts];let left=dist,vx=1,vy=0;
 for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],L=Math.hypot(b.x-a.x,b.y-a.y);if(L<1e-6)continue;
  vx=(b.x-a.x)/L;vy=(b.y-a.y)/L;if(left<=L)return{x:a.x+vx*left,y:a.y+vy*left,m:1,vx};left-=L}
 const e=P[P.length-1];
 if(r.cont&&P.length>1){const x=e.x+vx*left,y=clamp(e.y+vy*left,1.5,38.5);return{x:Math.min(x,25.5),y,m:x<25.5?1:0,vx}}
 return{x:e.x,y:e.y,m:0,vx:1}}
