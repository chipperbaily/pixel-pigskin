/* v5.59 (#393 step 1): THE ONE HOME OF THE PLAYER ART. CLASSIC's figures (skeleton, poses, uniform palette, soft outline, the side bitmap and the
   front/back figures), the pose leans (tackled fall, dive, missed-tackle lunge, locked lineman), the pick jump, the ground shadow and the ball.
   Standalone: it reads no game globals, so the game builds it in (build.sh, before ps.js) and the play pack's SPRITES view and the lab load this
   same file (D:\Pigskin\src\sprites.js); nobody keeps a copy. It sets PPSPR (and window.PPSPR). The game's caches and side/uniform choices stay
   in ps.js (figBmp, figPv, figFront, figSide) and drawP (p4-play.js) works out the pose clocks from the play, then draws through PPSPR.player.
   CALLS: make(u,skin,pose,ph,face,R,sc,mk) -> {c,ax,ay}  (u = a uniform, skin = SK[tone][0], pose stand|ready|p3|run, ph 0..1 run phase in 8ths,
          face 1 right / -1 left, R device px per game unit, sc scale (default SCALE), mk 1 = the COLOR HELP helmet ring);
          frontMake(u,skin,pose,ph,back,ppu); lean(kind,t,dir,fs) -> {ang,ox} for 'fall' | 'dive' | 'miss' | 'lock' (t = seconds; for 'lock' the wobble phase);
          jump(t) -> the pick jump height in game units; player(ctx,x,y,R,o) draws one figure and its shadow (x,y = the feet in game units on the
          canvas, o = {b: a make() bitmap, ang, ox, jump, alpha, src (a tinted copy of b.c)}); ball(ctx,x,y,z) with ctx in game units. */
var PPSPR=(function(){
'use strict';
const SK=[['#f1c9a0','#d9a97c'],['#c68c5f','#a96f45'],['#8a5a3b','#6e4429']];
const hx6=h=>typeof h==='string'&&/^#[0-9a-fA-F]{6}$/.test(h)?h:'#808080';
const SPR_SCALE=1.15;
const FG_W=22,FG_H=24,FG_AX=11,FG_AY=22; /* bitmap box in game units; the feet centre sits at (AX,AY) */
const shK=(h,k)=>{const n=parseInt(hx6(h).slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return'#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('')};
const FG_L1=3.7,FG_L2=3.5,FG_TORSO=4.4,FG_UA=2.9,FG_FA=2.6;
const FG_POSES={
 stand:{lean:.14,hd:.02,tilt:0,legs:[[.24,.1],[-.2,.08]],arms:[[.10,.30],[-.10,.05]]},
 ready:{lean:.55,hd:.30,tilt:0,legs:[[.85,1.05],[.15,.55]],arms:[[.75,1.35],[.45,1.15]]},
 p3:{lean:1.18,hd:.62,tilt:-.28,legs:[[.95,1.18],[-.30,.32]],arms:[[.30,.70],[.15,1.05]]}};
function fgRun(ph){
 const p=ph*Math.PI*2,legs=[],arms=[];
 for(let i=0;i<2;i++){const q=p+i*Math.PI;legs.push([.85*Math.cos(q),.25+1.0*Math.max(0,-Math.sin(q))])}
 for(let i=0;i<2;i++){const q=p+i*Math.PI,u=-.9*Math.cos(q)+.1;arms.push([u,u+1.15])}
 return{lean:.24,hd:.12,tilt:0,legs,arms,lift:.9*(1-Math.abs(Math.cos(p)))}}
function fgSolve(kind,ph){
 const P=kind==='run'?fgRun(ph):FG_POSES[kind],hip={x:0,y:0},sh={x:FG_TORSO*Math.sin(P.lean),y:-FG_TORSO*Math.cos(P.lean)},hd=P.hd,head={x:sh.x+2.5*Math.sin(hd),y:sh.y-2.5*Math.cos(hd)};
 const legs=P.legs.map(([a,b])=>{const k={x:FG_L1*Math.sin(a),y:FG_L1*Math.cos(a)},bb=a-b,an={x:k.x+FG_L2*Math.sin(bb),y:k.y+FG_L2*Math.cos(bb)};
  const t=Math.max(-.2,Math.min(.75,-bb*.5)),heel={x:an.x-.9*Math.cos(t),y:an.y-.9*Math.sin(t)+.2},toe={x:an.x+1.9*Math.cos(t),y:an.y+1.9*Math.sin(t)+.2};return{k,an,heel,toe,t}});
 const arms=P.arms.map(([u,f])=>{const e={x:sh.x+FG_UA*Math.sin(u),y:sh.y+FG_UA*Math.cos(u)};return{e,w:{x:e.x+FG_FA*Math.sin(f),y:e.y+FG_FA*Math.cos(f)}}});
 let low=-1e9,minx=1e9,maxx=-1e9;const pts=[hip,sh,head,{x:head.x+3.4,y:head.y},{x:head.x-3.2,y:head.y}];
 legs.forEach(l=>{pts.push(l.k,l.an,l.heel,l.toe);low=Math.max(low,l.heel.y+.5,l.toe.y+.5)});arms.forEach(a=>{pts.push(a.e,a.w)});
 pts.forEach(p=>{minx=Math.min(minx,p.x);maxx=Math.max(maxx,p.x)});
 return{P,hip,sh,head,legs,arms,tx:-(minx+maxx)/2,ty:-low-(P.lift||0),tilt:P.tilt||0}}
/* v2.38: the palette of one uniform. Every drawn swatch is here (the preview cache key is made from all of it): helmet shell/stripe/mask/logo, jersey main/trim/number/sleeve, pants main/stripe, socks main/stripe, gloves, shoes. A missing or bad sleeve = the jersey's main color (SAME AS JERSEY). */
const fgHx=(v,d)=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v:d;
function fgPal(u,tone){const hj=u.helmet,jj=u.jersey,H=hx6(hj.shell),J=hx6(jj.main),SL=fgHx(jj.sleeve,J),P=hx6(u.pants.main),S=hx6(u.socks.main),T=hx6(jj.trim),G=hx6(u.gloves||jj.trim),B=hx6(u.shoes),Q=hx6(u.pants.stripe),C=hx6(u.socks.stripe),HS=hx6(hj.stripe);
 return{H,hk:shK(H,.78),hl:shK(H,1.16),hs:HS,m:hx6(hj.mask),lg:fgHx(hj.logo,HS),J,jl:shK(J,1.18),jk:shK(J,.78),t:T,tk:shK(T,.78),n:fgHx(jj.number,T),sl:SL,slk:shK(SL,.76),
  P,pk:shK(P,.74),q:Q,qk:shK(Q,.78),S,sk:shK(S,.78),c:C,ck:shK(C,.78),g:G,gk:shK(G,.78),b:B,bk:shK(B,.78),skin:tone,skd:shK(tone,.8),e:'#1a1a1a'}}
function fgCirc(c,x,y,r,col,ol){if(ol){c.beginPath();c.arc(x,y,r,0,7);c.lineWidth=ol.w*2;c.strokeStyle=ol.col(col);c.stroke()}c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()}
function fgLimb(c,a,b,wa,wb,col,ol){
 const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
 const quad=()=>{c.beginPath();c.moveTo(a.x+nx*wa/2,a.y+ny*wa/2);c.lineTo(b.x+nx*wb/2,b.y+ny*wb/2);c.lineTo(b.x-nx*wb/2,b.y-ny*wb/2);c.lineTo(a.x-nx*wa/2,a.y-ny*wa/2);c.closePath()};
 if(ol){c.strokeStyle=ol.col(col);c.lineWidth=ol.w*2;c.lineJoin='round';quad();c.stroke();c.beginPath();c.arc(a.x,a.y,wa/2,0,7);c.stroke();c.beginPath();c.arc(b.x,b.y,wb/2,0,7);c.stroke()}
 c.fillStyle=col;quad();c.fill();c.beginPath();c.arc(a.x,a.y,wa/2,0,7);c.fill();c.beginPath();c.arc(b.x,b.y,wb/2,0,7);c.fill()}
const fgFrac=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
/* v2.38: the shapes the natural body is made of. fgPoly = a polygon (optional soft outline), fgTap = a tapered bar as 4 points, fgSm/fgSfill = a smoothed (rounded) polygon */
function fgPoly(c,pts,col,ol,join){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();
 if(ol){c.lineJoin=join||'round';c.miterLimit=2.2;c.lineWidth=ol.w*2;c.strokeStyle=ol.col(col);c.stroke()}
 c.fillStyle=col;c.fill()}
function fgTap(a,b,wa,wb){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
 return[{x:a.x+nx*wa/2,y:a.y+ny*wa/2},{x:b.x+nx*wb/2,y:b.y+ny*wb/2},{x:b.x-nx*wb/2,y:b.y-ny*wb/2},{x:a.x-nx*wa/2,y:a.y-ny*wa/2}]}
function fgSm(c,pts){const n=pts.length,mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});c.beginPath();const m0=mid(pts[n-1],pts[0]);c.moveTo(m0.x,m0.y);
 for(let i=0;i<n;i++){const p=pts[i],m=mid(p,pts[(i+1)%n]);c.quadraticCurveTo(p.x,p.y,m.x,m.y)}c.closePath()}
function fgSfill(c,pts,col,ol){fgSm(c,pts);if(ol){c.lineJoin='round';c.lineWidth=ol.w*2;c.strokeStyle=ol.col(col);c.stroke()}c.fillStyle=col;c.fill()}
/* a leg: sock from the ankle to just under the knee with two square stripes, a short low cleat, and ONE pants shape from the hip to just below the knee (the side stripe on the near leg) */
function fgLeg(c,l,hip,pl,far,ol){
 const k=l.k,an=l.an,Sc=far?pl.sk:pl.S,Pc=far?pl.pk:pl.P,Cc=far?pl.ck:pl.c,Bc=far?pl.bk:pl.b,Qc=far?pl.qk:pl.q,below=fgFrac(k,an,.2);
 fgLimb(c,an,fgFrac(k,an,.1),1.75,2.0,Sc,ol);
 fgPoly(c,fgTap(fgFrac(k,an,.5),fgFrac(k,an,.58),1.94,1.9),Cc,null);fgPoly(c,fgTap(fgFrac(k,an,.67),fgFrac(k,an,.73),1.9,1.86),Cc,null);
 const t=l.t,d={x:Math.cos(t),y:Math.sin(t)},n={x:-Math.sin(t),y:Math.cos(t)},P=(a2,b2)=>({x:an.x+d.x*a2+n.x*b2,y:an.y+d.y*a2+n.y*b2});
 fgSfill(c,[P(-.85,-.15),P(.3,-.3),P(1.3,.0),P(1.6,.45),P(1.45,.72),P(-.85,.72)],Bc,ol);
 fgPoly(c,[P(-.8,.54),P(1.5,.54),P(1.42,.7),P(-.8,.7)],shK(Bc,1.6),null);
 const nrm=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;return{x:-dy/L,y:dx/L}},n1=nrm(hip,k),n2=nrm(k,below),nk={x:(n1.x+n2.x)/2,y:(n1.y+n2.y)/2};
 const off=(p,nn,w)=>({x:p.x+nn.x*w,y:p.y+nn.y*w});
 fgPoly(c,[off(hip,n1,1.65),off(k,nk,1.3),off(below,n2,1.15),off(below,n2,-1.15),off(k,nk,-1.3),off(hip,n1,-1.65)],Pc,ol,'round');
 c.beginPath();c.arc(hip.x,hip.y,1.65,0,7);c.fillStyle=Pc;c.fill();
 fgPoly(c,fgTap(fgFrac(k,an,.14),below,2.28,2.26),shK(Pc,.82),null);
 if(!far)fgLimb(c,fgFrac(hip,k,.1),fgFrac(k,an,.1),.7,.7,Qc,null)}
/* an arm: the sleeve color from the lower shoulder point to the elbow with a trim cuff, the forearm skin, the hand in the glove color; the near sleeve's edge is a soft darker shade (about .72) */
function fgArm(c,sp,a,pl,far,ol){const sl=far?pl.slk:pl.sl,tr=far?pl.tk:pl.t,ol2=ol&&!far?{w:ol.w,col:x=>shK(x,.72)}:ol;
 fgLimb(c,sp,a.e,2.05,1.75,sl,ol2);
 fgLimb(c,fgFrac(sp,a.e,.66),fgFrac(sp,a.e,.86),1.86,1.78,tr,null);
 fgLimb(c,a.e,a.w,1.4,1.2,far?pl.skd:pl.skin,ol);
 fgCirc(c,a.w.x,a.w.y,.88,far?pl.gk:pl.g,ol)}
/* the helmet (drawn at 90% of the old size by fgDraw): shell, shade, shine, stripe, logo, face, eye, mask */
function fgHead(c,S,pl,ol){c.save();c.translate(S.head.x,S.head.y);c.rotate(S.tilt);const H=pl.H;
 if(pl.mk){c.beginPath();c.ellipse(0,0,3.0+(ol?ol.w:0)+.45,2.7+(ol?ol.w:0)+.45,0,0,7);c.lineWidth=.6;c.strokeStyle='#ffffff';c.stroke()}   /* v3.80 COLOR HELP: a thin white ring around my players' helmets */
 if(ol){c.beginPath();c.ellipse(0,0,3.0,2.7,0,0,7);c.lineWidth=ol.w*2;c.strokeStyle=ol.col(H);c.stroke()}
 c.beginPath();c.ellipse(0,0,3.0,2.7,0,0,7);c.fillStyle=H;c.fill();
 c.beginPath();c.ellipse(-.8,.55,2.1,1.9,0,0,7);c.fillStyle=pl.hk;c.fill();
 c.beginPath();c.ellipse(-.6,-1.1,1.3,.8,0,0,7);c.fillStyle=pl.hl;c.fill();
 c.beginPath();c.ellipse(0,0,2.3,2.0,0,Math.PI*1.1,Math.PI*1.9);c.lineWidth=.7;c.strokeStyle=pl.hs;c.stroke();
 fgPoly(c,[{x:.1,y:-1.55},{x:.65,y:-1.0},{x:.1,y:-.45},{x:-.45,y:-1.0}],pl.lg,null);
 c.beginPath();c.ellipse(1.55,.9,1.3,1.1,0,0,7);c.fillStyle=pl.skin;c.fill();
 c.beginPath();c.arc(1.75,.7,.32,0,7);c.fillStyle=pl.e;c.fill();
 c.beginPath();c.moveTo(1.7,-.35);c.lineTo(3.1,.6);c.lineTo(3.0,2.1);c.lineTo(1.4,2.2);c.moveTo(1.5,1.05);c.lineTo(3.05,1.15);c.lineWidth=.7;c.strokeStyle=pl.m;c.stroke();
 c.beginPath();c.arc(-.7,.5,.42,0,7);c.fillStyle=pl.e;c.fill();c.restore()}
/* v2.38 the natural body: the same skeleton, poses and hands as before; a shaped hip and jersey hem, lower rounded shoulders (the arms hang from a point below the old shoulder; the elbows follow by .6 of the drop, the wrists stay), no arc across the chest, hem band and two number marks on the jersey side */
function fgDraw(c,S,pl,ol){c.save();c.translate(S.tx,S.ty);c.lineJoin='round';
 const hip=S.hip,sh=S.sh,L=FG_TORSO,len=Math.hypot(sh.x-hip.x,sh.y-hip.y)||1,u={x:(sh.x-hip.x)/len,y:(sh.y-hip.y)/len},f={x:-u.y,y:u.x};
 const Q=(a,b)=>({x:hip.x+u.x*a+f.x*b,y:hip.y+u.y*a+f.y*b});
 const sp=Q(L-.85,.25),drop={x:sp.x-sh.x,y:sp.y-sh.y},arms=S.arms.map(a=>({e:{x:a.e.x+drop.x*.6,y:a.e.y+drop.y*.6},w:a.w}));
 fgArm(c,Q(L-.85,-.3),arms[1],pl,true,ol);fgLeg(c,S.legs[1],hip,pl,true,ol);
 fgSfill(c,[Q(.9,1.65),Q(.9,-1.65),Q(-.6,-2.0),Q(-1.4,-1.3),Q(-1.4,1.3),Q(-.5,1.85)],pl.P,ol);
 fgLeg(c,S.legs[0],hip,pl,false,ol);
 fgLimb(c,Q(L-.6,.3),S.head,1.7,1.6,pl.skd,ol);
 fgSfill(c,[Q(-.3,1.9),Q(1.4,1.7),Q(2.9,1.95),Q(L-.7,2.05),Q(L+.05,1.35),Q(L+.15,.2),Q(L-.1,-1.2),Q(L-.8,-2.05),Q(2.4,-1.95),Q(1.0,-1.75),Q(-.3,-2.0)],pl.J,ol);
 fgLimb(c,Q(1.3,.25),Q(L-1.1,.35),1.0,1.35,pl.jl,null);
 fgPoly(c,fgTap(Q(-.1,0),Q(.4,0),3.75,3.85),pl.t,null);
 fgPoly(c,fgTap(Q(1.6,.35),Q(3.1,.35),.55,.55),pl.n,null);fgPoly(c,fgTap(Q(1.6,1.2),Q(3.1,1.2),.55,.55),pl.n,null);
 c.save();c.translate(S.head.x,S.head.y);c.scale(.9,.9);c.translate(-S.head.x,-S.head.y);fgHead(c,S,pl,ol);c.restore();
 fgArm(c,sp,arms[0],pl,false,ol);c.restore()}
const FG_OL={w:.45,col:c=>shK(c,.5)};
/* the figure bitmap for one entity in one pose: {c: canvas, ax, ay: feet centre in bitmap pixels}. pose: stand|ready|p3|run; ph: 0..1 run phase (8 frames: 0, 1/8 ... 7/8); face: 1 right, -1 left (the bitmap is drawn mirrored) */
/* v2.30: figMake is the one place a figure is drawn onto a canvas of its own: the game's bitmap cache (figBmp) and the previews (LOOK, locker room: figPv) both call it. R = device pixels per game unit. */
function figMake(u,skin,pose,ph,face,R,sc,mk){
 const k=R*(sc||SPR_SCALE),w=Math.ceil(FG_W*k),h=Math.ceil(FG_H*k),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 if(x){x.save();x.setTransform(face<0?-k:k,0,0,k,face<0?w-FG_AX*k:FG_AX*k,FG_AY*k);
  fgDraw(x,fgSolve(pose,ph),Object.assign(fgPal(u,skin),mk?{mk:1}:{}),FG_OL);x.restore()}
 return{c,ax:face<0?w-FG_AX*k:FG_AX*k,ay:FG_AY*k}}
const FGSH=[5.75,1.3,.2]; /* the ground shadow under a figure: half width, half height, drop, in game units (drawP uses the same numbers) */
/* ---------- v2.39: the FRONT view (and its BACK view) of the same natural body, for the places that show players facing or turned away from the viewer (the kick screen). Drawn from the same parts and colors (fgPal) as the side figure; it is not the side figure turned around.
   Units: 1 = the side figure's game unit; the origin is the ground between the feet, y grows downward (the mock-up's frontSolve/drawFront). Poses: stand, ready, p3, run (8 frames, ph = 0..1). Cached per palette, skin, pose, frame, view and pixels-per-unit; resetSprites() clears it. ---------- */
const FRB={W:14,H:20,AX:7,AY:19}; /* the bitmap box in front units; the feet centre sits at (AX,AY) */
function fgFrontSolve(kind,ph){
 const P=(x,y)=>({x,y});let F;
 if(kind==='stand')F={ank:[P(-1.5,-.9),P(1.5,-.9)],knee:[P(-1.4,-4.4),P(1.4,-4.4)],hip:[P(-1.25,-8.0),P(1.25,-8.0)],wY:-8.4,wW:3.8,shY:-12.0,shW:6.0,head:P(0,-14.75),neck:1,elb:[P(-3.35,-9.6),P(3.35,-9.6)],hand:[P(-3.2,-7.55),P(3.2,-7.55)]};
 else if(kind==='ready')F={ank:[P(-2.1,-.9),P(2.1,-.9)],knee:[P(-2.5,-3.7),P(2.5,-3.7)],hip:[P(-1.3,-6.4),P(1.3,-6.4)],wY:-6.6,wW:3.9,shY:-9.7,shW:6.0,head:P(0,-12.25),neck:.5,elb:[P(-3.4,-7.0),P(3.4,-7.0)],hand:[P(-2.35,-4.7),P(2.35,-4.7)]};
 else if(kind==='p3')F={ank:[P(-2.5,-.9),P(2.5,-.9)],knee:[P(-2.7,-3.1),P(2.7,-3.1)],hip:[P(-1.4,-5.0),P(1.4,-5.0)],wY:-5.2,wW:4.0,shY:-7.6,shW:6.1,head:P(0,-9.55),neck:0,elb:[P(-2.9,-4.4),P(3.35,-5.5)],hand:[P(-1.7,-.7),P(2.6,-3.9)]};
 else{const p=ph*Math.PI*2,lift=[0,1].map(i=>Math.max(0,Math.sin(p+i*Math.PI))),sw=[0,1].map(i=>Math.sin(p+i*Math.PI)),bob=-.5*(1-Math.abs(Math.cos(p)));
  F={ank:[0,1].map(i=>P((i?1:-1)*1.35,-.9-lift[i]*2.6+bob)),knee:[0,1].map(i=>P((i?1:-1)*1.35,-4.4-lift[i]*1.9+bob)),hip:[P(-1.2,-8.0+bob),P(1.2,-8.0+bob)],wY:-8.4+bob,wW:3.8,shY:-11.9+bob,shW:6.0,head:P(0,-14.6+bob),neck:1,elb:[],hand:[],lift};
  /* arm pump: the forearm keeps its length (2.05) in every frame; the forward hand rises toward the chest, the back hand drops toward the hip */
  [0,1].forEach(i=>{const s=i?1:-1,t=(sw[1-i]+1)/2,e=P(s*3.25,F.shY+.55+2.45-.6*t),an=t*2.3,L=2.05;F.elb.push(e);F.hand.push(P(e.x-s*Math.sin(an)*L,e.y+Math.cos(an)*L))})}
 F.kind=kind;return F}
/* back=true: the figure seen from behind: no face, cage or V collar; a straight collar band; the number 0 on the back */
function fgFrontDraw(c,F,pl,ol,back){c.save();c.lineJoin='round';
 const soft=ol?{w:ol.w,col:x=>shK(x,.72)}:null;
 const order=F.lift?(F.lift[0]>F.lift[1]?[1,0]:[0,1]):[0,1];
 order.forEach(i=>{const an=F.ank[i],k=F.knee[i],h=F.hip[i],below=fgFrac(k,an,.2),side=i?1:-1;
  fgLimb(c,an,fgFrac(k,an,.1),1.75,1.95,pl.S,ol);
  fgPoly(c,fgTap(fgFrac(k,an,.42),fgFrac(k,an,.52),1.92,1.9),pl.c,null);fgPoly(c,fgTap(fgFrac(k,an,.62),fgFrac(k,an,.69),1.9,1.88),pl.c,null);
  fgSfill(c,[{x:an.x-1.05,y:an.y+.25},{x:an.x-.85,y:an.y-.15},{x:an.x+.85,y:an.y-.15},{x:an.x+1.05,y:an.y+.25},{x:an.x+1.0,y:an.y+.72},{x:an.x-1.0,y:an.y+.72}],pl.b,ol);
  fgPoly(c,[{x:an.x-1.0,y:an.y+.54},{x:an.x+1.0,y:an.y+.54},{x:an.x+.95,y:an.y+.72},{x:an.x-.95,y:an.y+.72}],shK(pl.b,1.6),null);
  const nrm=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;return{x:-dy/L,y:dx/L}},n1=nrm(h,k),n2=nrm(k,below),nk={x:(n1.x+n2.x)/2,y:(n1.y+n2.y)/2},off=(p,nn,w)=>({x:p.x+nn.x*w,y:p.y+nn.y*w});
  fgPoly(c,[off(h,n1,1.45),off(k,nk,1.22),off(below,n2,1.1),off(below,n2,-1.1),off(k,nk,-1.22),off(h,n1,-1.45)],pl.P,ol,'round');
  fgPoly(c,fgTap(fgFrac(k,an,.14),below,2.12,2.12),shK(pl.P,.82),null);
  const t1=fgFrac(h,k,.08),t2=fgFrac(k,an,.12);fgLimb(c,{x:t1.x+side*1.0,y:t1.y},{x:t2.x+side*.82,y:t2.y},.55,.5,pl.q,null)});
 fgSfill(c,[{x:-F.wW/2-.1,y:F.wY},{x:F.wW/2+.1,y:F.wY},{x:F.hip[1].x+1.4,y:F.hip[1].y+.6},{x:0,y:F.hip[0].y+1.2},{x:F.hip[0].x-1.4,y:F.hip[0].y+.6}],pl.P,ol);
 const hw=F.shW/2,wy=F.wY,sy=F.shY,ww=F.wW/2;
 if(F.neck)fgLimb(c,{x:0,y:sy+.2},{x:0,y:F.head.y+1.6},1.7,1.6,pl.skd,ol);
 fgSfill(c,[{x:-ww-.1,y:wy+.35},{x:ww+.1,y:wy+.35},{x:ww+.35,y:(wy+sy)/2+.2},{x:hw-.15,y:sy+.75},{x:hw-.75,y:sy-.15},{x:1.05,y:sy-.35},{x:-1.05,y:sy-.35},{x:-hw+.75,y:sy-.15},{x:-hw+.15,y:sy+.75},{x:-ww-.35,y:(wy+sy)/2+.2}],pl.J,ol);
 fgPoly(c,[{x:ww-.25,y:wy+.2},{x:ww+.2,y:wy+.2},{x:ww+.4,y:(wy+sy)/2},{x:hw-.35,y:sy+.9},{x:hw-1.1,y:sy+1.0},{x:ww-.6,y:(wy+sy)/2}],pl.jk,null);
 fgLimb(c,{x:-hw+1.1,y:sy+.25},{x:hw-1.1,y:sy+.25},.8,.8,pl.jl,null);
 fgPoly(c,fgTap({x:0,y:wy+.35},{x:0,y:wy-.15},F.wW+.2,F.wW+.15),pl.t,null);
 if(F.neck){if(back)fgPoly(c,[{x:-1.1,y:sy-.3},{x:1.1,y:sy-.3},{x:.9,y:sy+.2},{x:-.9,y:sy+.2}],pl.t,null);else fgPoly(c,[{x:-.95,y:sy-.3},{x:.95,y:sy-.3},{x:0,y:sy+.75}],pl.t,null)}
 /* the number 0, in the number color, on the chest (on the back from behind) */
 const nyT=sy+(F.kind==='p3'?.9:1.5),nyB=Math.min(wy-.6,nyT+(F.kind==='p3'?1.2:2.0));
 if(nyB>nyT+.4){const cy=(nyT+nyB)/2,rh=(nyB-nyT)/2,rw=Math.min(.85,rh*.62);c.beginPath();c.ellipse(0,cy,rw,rh,0,0,7);c.lineWidth=.5;c.strokeStyle=pl.n;c.stroke()}
 c.save();c.translate(F.head.x,F.head.y);const H=pl.H;
 if(ol){c.beginPath();c.ellipse(0,0,2.55,2.45,0,0,7);c.lineWidth=ol.w*2;c.strokeStyle=ol.col(H);c.stroke()}
 c.beginPath();c.ellipse(0,0,2.55,2.45,0,0,7);c.fillStyle=H;c.fill();
 c.beginPath();c.ellipse(0,.5,2.5,1.9,0,0,Math.PI);c.fillStyle=pl.hk;c.fill();
 c.beginPath();c.ellipse(-.8,-1.2,.9,.55,-.4,0,7);c.fillStyle=pl.hl;c.fill();
 fgPoly(c,fgTap({x:0,y:-2.45},{x:0,y:back?2.0:-.6},.75,.55),pl.hs,null);
 c.beginPath();c.arc(-2.2,.1,.38,0,7);c.arc(2.2,.1,.38,0,7);c.fillStyle=pl.lg;c.fill();
 if(!back){
  c.beginPath();c.ellipse(0,.75,1.45,1.35,0,0,7);c.fillStyle=pl.skin;c.fill();
  c.beginPath();c.arc(-.55,.45,.26,0,7);c.arc(.55,.45,.26,0,7);c.fillStyle=pl.e;c.fill();
  c.strokeStyle=pl.m;c.lineWidth=.42;c.lineCap='round';c.beginPath();
  c.moveTo(-1.75,.85);c.lineTo(1.75,.85);c.moveTo(-1.55,1.6);c.lineTo(1.55,1.6);c.moveTo(0,-.05);c.lineTo(0,2.3);
  c.moveTo(-1.85,-.1);c.quadraticCurveTo(-1.9,2.0,0,2.35);c.quadraticCurveTo(1.9,2.0,1.85,-.1);c.stroke()}
 c.restore();
 [0,1].forEach(i=>{const s=i?1:-1,sp={x:s*(hw-.85),y:sy+.55},e=F.elb[i],w=F.hand[i];
  fgLimb(c,sp,e,2.0,1.72,pl.sl,soft);fgLimb(c,fgFrac(sp,e,.66),fgFrac(sp,e,.86),1.84,1.76,pl.t,null);
  fgLimb(c,e,w,1.38,1.18,pl.skin,ol);fgCirc(c,w.x,w.y,.85,pl.g,ol)});
 c.restore()}
/* the bitmap of one front (back=false) or back (back=true) figure; ppu = device pixels per front unit. Returns {c, ax, ay} (the feet centre in bitmap pixels). */
function figFMake(u,skin,pose,ph,back,ppu){
 const w=Math.ceil(FRB.W*ppu),h=Math.ceil(FRB.H*ppu),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 if(x){x.save();x.setTransform(ppu,0,0,ppu,FRB.AX*ppu,FRB.AY*ppu);fgFrontDraw(x,fgFrontSolve(pose,ph),fgPal(u,skin),FG_OL,back);x.restore()}
 return{c,ax:FRB.AX*ppu,ay:FRB.AY*ppu}}
/* v5.59: the pose leans drawP used (fs = -1 when the field is flipped, dir = the way he goes over); identical numbers */
function lean(kind,t,dir,fs){let ang=0,ox=0;
 if(kind==='fall'){const u=Math.min(1,t/.35),k=u*u*(3-2*u);ang=fs*dir*k*1.52;ox=fs*dir*k*3}
 else if(kind==='dive'){const u=Math.min(1,t/.28),k=u*(2-u);ang=fs*dir*k*1.35;ox=fs*dir*k*5}
 else if(kind==='miss'){const k=Math.sin(Math.PI*Math.min(1,t/.5));ang=fs*dir*k*1.1;ox=fs*dir*k*4}
 else if(kind==='lock'){ang=fs*dir*(.17+.05*Math.sin(t));ox=fs*dir*1.5}
 return{ang,ox}}
const jump=t=>Math.sin(Math.PI*Math.min(1,t/.5))*9;   /* the interceptor's jump (t = s since the pick, up to .55) */
/* one figure with its ground shadow, at device pixels: x,y = his feet in game units on this canvas, R = device px per game unit */
function player(ctx,x,y,R,o){const b=o.b,ang=o.ang||0,ox=o.ox||0,k=R*SPR_SCALE,dx=(x+ox)*R,dy=y*R;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse((x+ox*.6)*R,(y+FGSH[2])*R,FGSH[0]*(1+.7*Math.abs(ang))*R,FGSH[1]*R,0,0,7);ctx.fill();
 if(o.alpha!=null)ctx.globalAlpha=o.alpha;
 const src=o.src||b.c;
 if(ang){const pv=5*k,c=Math.cos(ang),s=Math.sin(ang);ctx.setTransform(c,s,-s,c,dx,dy-pv);ctx.drawImage(src,-b.ax,-(b.ay-pv));ctx.setTransform(1,0,0,1,0,0)}
 else ctx.drawImage(src,Math.round(dx-b.ax),Math.round(dy-b.ay-Math.round(o.jump||0)*R));
 ctx.globalAlpha=1}
/* the ball, ctx already in game units; z = its height (yards) */
function ball(ctx,x,y,z){
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+1,3.3,1.1,0,0,7);ctx.fill();
 const yy=y-3-(z||0)*5;
 ctx.fillStyle='#8a4b1f';ctx.beginPath();ctx.ellipse(x,yy,3.4,2.2,-.2,0,7);ctx.fill();
 ctx.strokeStyle='#5a2d10';ctx.lineWidth=.5;ctx.stroke();
 ctx.strokeStyle='#fff';ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(x-1.2,yy-.1);ctx.lineTo(x+1.2,yy-.1);ctx.stroke()}
return{version:1,SCALE:SPR_SCALE,SK,hx6,shK,FG_W,FG_H,FG_AX,FG_AY,FG_OL,FGSH,FRB,poses:FG_POSES,solve:fgSolve,pal:fgPal,draw:fgDraw,make:figMake,frontSolve:fgFrontSolve,frontDraw:fgFrontDraw,frontMake:figFMake,lean,jump,player,ball}
})();
if(typeof window!=='undefined')window.PPSPR=PPSPR;
