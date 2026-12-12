
/* ---------- sprites: layered and uniform-driven ----------
   Every player is built from parts (helmet, jersey, pants, socks, shoes, gloves, number)
   using a uniform object. S.uni is yours, G.opp.uni is the opponent's.
   To customize later, change a field and call resetSprites().
   uniform = { helmet:{shell,stripe,mask,logo}, jersey:{main,trim,number},
               pants:{main,stripe}, socks:{main,stripe}, shoes, gloves, outline } */
/* v2.02: shared colors (the old defense card art is gone since v3.07; dc.js cardSvg has its own DCC colors); the card colors do not follow the team colors */
const PAL={dark:'#0b0f1a',light:'#f4f4f8',red:'#ff6b6b',redHi:'#ffa3a3',redLo:'#c23b3b',gold:'#ffe14d',man:'#ffd400',rush:'#c79bff',turf0:'#2a6034',turf1:'#2f6b3a',los:'#8cbcff'};
const SW=12,SH=18;let ANIM_DT=0; /* v1.59: frame time for the run cycle */
const SK=[['#f1c9a0','#d9a97c'],['#c68c5f','#a96f45'],['#8a5a3b','#6e4429']];
const DIG={'0':['11','10','11'],'1':['01','01','01'],'2':['11','01','10'],'3':['11','01','11'],'4':['10','11','01'],'5':['11','10','01'],'6':['10','11','11'],'7':['11','01','01'],'8':['11','11','11'],'9':['11','11','01']};
const NUMS2={'0':['11','11'],'1':['1','1'],'2':['11','10'],'3':['01','11'],'4':['10','01'],'5':['10','11'],'6':['01','10'],'7':['11','01'],'8':['11','11'],'9':['11','00']};
const NUMS={OL:[62,64,66,68,70],QB:[12],RB:[22],TE:[86],WR:[81,84,88],DL:[91,92,93,94],LB:[51,52,53],DB:[21,24,29,31],K:[3]};
const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const shade=(h,f)=>'#'+hexRGB(h).map(v=>{v=f<0?v*(1+f):v+(255-v)*f;return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')}).join('');
const lum=h=>{const[r,g,b]=hexRGB(h);return .3*r+.59*g+.11*b};
function defaultUni(c,away){
 const ink=lum(c.c)>150?'#1a1a22':'#f4f4f8';
 return{helmet:{shell:c.d,stripe:'#f4f4f8',mask:'#cfd3dc',logo:c.c},
  jersey:{main:c.c,trim:'#f4f4f8',number:ink},
  pants:{main:away?c.d:'#e9ebf2',stripe:c.c},
  socks:{main:c.c,stripe:'#f4f4f8'},shoes:'#16161c',gloves:'#f4f4f8',outline:'#0b0b12'}}
function dress(e,side,i){
 const n=NUMS[e.k]||[0];e.side=side;e.num=n[i%n.length];e.tone=(e.k.charCodeAt(0)+i*5+(side==='me'?1:2))%3}
const spriteCache={};
function resetSprites(){for(const k in spriteCache)delete spriteCache[k];if(typeof FIG!=='undefined')FIG.bmp={};if(typeof FIGPV!=='undefined'){FIGPV.m={};FIGPV.n=0}if(typeof FIGX!=='undefined'){FIGX.m={};FIGX.n=0}dcCacheClear()}
function spriteGrid(u,tone,frame,num,kind){
 const P=1,w=SW+2,h=SH+2,g=Array.from({length:h},()=>Array(w).fill(null)),sk=SK[tone%3];
 const put=(x,y,c)=>{if(c&&x>=0&&x<SW&&y>=0&&y<SH)g[y+P][x+P]=c};
 const rect=(x,y,ww,hh,c)=>{for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)put(x+i,y+j,c)};
 const jm=u.jersey.main,jd=shade(jm,-.22);
 /* legs: [x, lift]. back leg first */
 /* v1.59: a four-pose run cycle (frames 1 to 4: far leg back / legs passing / far leg forward / passing) with arms swinging against the legs; frame 0 stands. [x, lift] with the far leg first.
    v1.93: the body is turned more sideways (a narrower torso, arms and legs closer together) and the pants are longer (4 rows instead of 2) with a stripe down the side of each leg. */
 const L=[[[4,0],[5,0]],[[2,1],[6,0]],[[5,0],[4,2]],[[6,0],[2,1]],[[4,2],[5,0]]][frame%5];
 L.forEach(([x0,lift],idx)=>{
  const pm=idx?u.pants.main:shade(u.pants.main,-.12),ph=4-lift,ps=idx?u.pants.stripe:shade(u.pants.stripe,-.15);
  rect(x0,12,3,ph,pm);
  for(let y=13;y<12+ph;y++){put(x0,y,shade(pm,.1));put(x0+2,y,shade(pm,-.15))}
  rect(x0+1,12,1,ph,ps);                                   /* the side stripe, from the waist to the hem */
  put(x0,12,shade(pm,-.3));put(x0+2,12,shade(pm,-.3));     /* waistband shadow */
  rect(x0,16-lift,3,1,u.socks.main);if(lift<1)put(x0,16,u.socks.stripe);
  rect(x0,17-lift,4,1,u.shoes);put(x0+3,17-lift,shade(u.shoes,.55));put(x0+1,17-lift,shade(u.shoes,.2))});
 rect(3,12,6,1,shade(u.pants.main,-.2));put(5,12,u.pants.stripe);put(6,12,u.pants.stripe);  /* belt line between the legs */
 /* arms */
 const AR=[[2,9],[10,1],[9,2],[1,10],[2,9]][frame%5];
 for(const[ax,back]of[[AR[0],1],[AR[1],0]]){
  const m=back?jd:jm;
  rect(ax,8,1,2,m);put(ax,8,back?jd:shade(jm,.14));put(ax,9,back?shade(u.jersey.trim,-.2):u.jersey.trim);
  rect(ax,10,1,2,back?sk[1]:sk[0]);put(ax,11,back?shade(u.jersey.trim,-.25):u.jersey.trim);put(ax,12,back?shade(u.gloves,-.2):u.gloves)}
 /* torso: six wide, five tall (turned to the side) */
 rect(3,7,6,1,jm);rect(3,8,6,4,jm);rect(5,7,2,1,u.jersey.trim);
 /* shoulder pads: shaded, bulkier for linemen and linebackers */
 put(2,7,jd);put(9,7,jd);put(3,7,shade(jm,.2));put(4,7,shade(jm,.12));
 if(kind==='OL'||kind==='DL'||kind==='LB'){put(2,8,jd);put(9,8,jd)}
 /* torso shading: light on the left, dark on the right, hem at the bottom */
 for(let y=8;y<11;y++)put(3,y,shade(jm,.1));
 rect(8,8,1,4,jd);rect(3,11,6,1,jd);rect(7,9,1,2,shade(jm,-.1));
 for(let x=4;x<8;x++)put(x,11,shade(jm,-.14));
 /* v1.94: smaller jersey numbers: two rows tall (was three) and a 1 is one pixel wide, so a number like 81 or 12 is only 4 pixels across */
 const s=String(num),gl=[...s].map(c=>NUMS2[c]),wd=gl.reduce((a,b)=>a+b[0].length,0)+(gl.length-1);let nx=3+Math.floor((5-wd)/2);
 for(const d of gl){for(let r=0;r<2;r++)for(let c=0;c<d[r].length;c++)if(d[r][c]==='1')put(nx+c,8+r,u.jersey.number);nx+=d[0].length+1}
 /* neck + helmet */
 rect(5,6,3,1,sk[1]);
 const hs=u.helmet.shell;
 rect(4,0,4,1,hs);rect(3,1,5,5,hs);rect(3,5,5,1,shade(hs,-.2));
 rect(4,1,4,1,u.helmet.stripe);put(5,3,u.helmet.logo);put(5,4,u.helmet.logo);put(3,2,shade(hs,.25));put(4,2,shade(hs,.25));
 put(4,0,shade(hs,.35));put(5,0,shade(hs,.2));put(7,2,shade(hs,-.2));put(7,3,shade(hs,-.2));put(7,4,shade(hs,-.28));
 put(6,3,shade(hs,-.5));                      /* ear hole */
 rect(8,2,2,3,sk[0]);put(8,2,shade(sk[0],.1));put(9,2,sk[0]);
 put(8,3,'#f4f4f8');put(9,3,'#14141c');       /* eye: white and pupil */
 put(8,4,shade(sk[0],-.1));put(9,4,shade(sk[0],-.1));
 rect(8,5,2,1,sk[1]);
 /* facemask: a vertical bar down the front, a bar under the eye, the chin bar, and a chin strap */
 put(10,2,u.helmet.mask);put(10,3,u.helmet.mask);put(10,4,u.helmet.mask);put(10,5,u.helmet.mask);
 put(9,4,shade(u.helmet.mask,-.12));rect(8,5,2,1,u.helmet.mask);put(7,5,shade(hs,-.35));

 /* v1.59: running players lean the head and neck one pixel forward */
 if(frame>0)for(let y=0;y<=6;y++){const row=g[y+P];for(let x=SW-1;x>=1;x--)row[x+P]=row[x-1+P];row[P]=null}
 /* outline pass */
 const out=u.outline||'#0b0b12',src=g.map(r=>r.slice());
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!src[j][i]){
  if((j>0&&src[j-1][i])||(j<h-1&&src[j+1][i])||(i>0&&src[j][i-1])||(i<w-1&&src[j][i+1]))g[j][i]=out}
 return{g,w,h}}
function getSprite(e,frame,face){
 const key=e.side+e.tone+'|'+e.num+'|'+e.k+'|'+frame+'|'+face;
 let c=spriteCache[key];if(c)return c;
 const u=uniOf(e.side),{g,w,h}=spriteGrid(u,e.tone,frame,e.num,e.k);
 c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const col=g[j][i];if(col){x.fillStyle=col;x.fillRect(face>0?i:w-1-i,j,1,1)}}
 return spriteCache[key]=c}

/* ---------- v2.18: SMOOTH SIDE-VIEW FIGURES (the owner's pick from the sprite mock-up) ----------
   Players are drawn at the screen's own resolution on their own canvas layer (#cfg, FIG.R device pixels per game unit), no pixel grid, from a small skeleton (feet, shins, thighs, torso, arms, helmet).
   Each (side, skin tone, pose, run frame, facing) is drawn ONCE into a bitmap at the current scale and reused; resetSprites() and a resize/zoom (FIG.R changes) remake them. Nothing rebuilds the skeleton per frame.
   Size is one constant: SPR_SCALE = 1.15 (115% of the old 12x18 sprite; the owner chose it, v2.18). The old 12x18 pixel sprites (getSprite, spriteGrid) stay for the play designer and the menu previews.
   Outline = SOFT: each part gets a darker shade of its OWN color (shK(col,.5), multiplicative: this is NOT the lightening shade() above). Poses: 'stand', 'ready' (2-point), 'p3' (3-point), 'run' with 8 frames. */
const SPR_SCALE=1.15;
const FIG={R:1,dirty:false,n:0,bmp:{},cap:3,down:0}; /* v2.73: cap = the most device pixels per game unit the figure layer may use (3: on a 3x phone screen the full 4 made a 2.8 million pixel layer redrawn every frame, a big part of the lag); down = how many times the game stepped it down because play was slow (see perfTick in p4.js) */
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
function figBmp(e,pose,ph,face){
 const mk=e.side==='me'&&cbHelp()?1:0,key=e.side+(e.tone%3)+'|'+pose+'|'+ph+'|'+face+'|'+FIG.R+(mk?'|m':'');let b=FIG.bmp[key];if(b)return b;
 FIG.n++;return FIG.bmp[key]=figMake(uniOf(e.side),SK[e.tone%3][0],pose,ph,face,FIG.R,undefined,mk)}
function cbHelp(){try{return v24On('cb')}catch(e){return false}}
/* v2.30: the preview bitmaps. Cached by the drawn colours (the whole palette fgPal makes, so a change in any drawn swatch is a new key) + skin + pose + face + R; cleared by resetSprites and bounded, so redraws never grow it. */
const FGSH=[5.75,1.3,.2]; /* the ground shadow under a figure: half width, half height, drop, in game units (drawP uses the same numbers) */
const FIGPV={m:{},n:0};
function figPv(u,tone,pose,face,R){
 const sk=SK[tone%3][0],key=Object.values(fgPal(u,sk)).join(',')+'|'+pose+'|'+face+'|'+R;let b=FIGPV.m[key];if(b)return b;
 if(FIGPV.n>=96){FIGPV.m={};FIGPV.n=0}FIGPV.n++;return FIGPV.m[key]=figMake(u,sk,pose,0,face,R)}

/* ---------- v2.39: the FRONT view (and its BACK view) of the same natural body, for the places that show players facing or turned away from the viewer (the kick screen). Drawn from the same parts and colors (fgPal) as the side figure; it is not the side figure turned around.
   Units: 1 = the side figure's game unit; the origin is the ground between the feet, y grows downward (the mock-up's frontSolve/drawFront). Poses: stand, ready, p3, run (8 frames, ph = 0..1). Cached per palette, skin, pose, frame, view and pixels-per-unit; resetSprites() clears it. ---------- */
const FRB={W:14,H:20,AX:7,AY:19}; /* the bitmap box in front units; the feet centre sits at (AX,AY) */
const FIGX={m:{},n:0};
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
function figFront(u,tone,pose,ph,back,ppu){
 ppu=Math.max(.5,Math.round(ppu*16)/16);const sk=SK[tone%3][0],key=Object.values(fgPal(u,sk)).join(',')+'|F'+pose+'|'+ph+'|'+(back?1:0)+'|'+ppu;let b=FIGX.m[key];if(b)return b;
 if(FIGX.n>=160){FIGX.m={};FIGX.n=0}FIGX.n++;return FIGX.m[key]=figFMake(u,sk,pose,ph,back,ppu)}
/* the SIDE figure at a chosen scale (the play designer draws it at the old pixel player's size instead of the game's 115%); cached with the front figures */
function figSide(u,tone,pose,ph,face,R,sc){
 const sk=SK[tone%3][0],key=Object.values(fgPal(u,sk)).join(',')+'|S'+pose+'|'+ph+'|'+face+'|'+R+'|'+sc;let b=FIGX.m[key];if(b)return b;
 if(FIGX.n>=160){FIGX.m={};FIGX.n=0}FIGX.n++;return FIGX.m[key]=figMake(u,sk,pose,ph,face,R,sc)}

/* ---------- v2.09 (UI step 7): team outlines and the opponent uniform guard.
   Runtime only: RUNU holds copies of the two uniforms for the game that is on screen. S.uni, G.opp.uni, saves, snapshots and backups are never written.
   Side is shown by the outline alone: the team with the LIGHTER jersey (WCAG relative luminance) gets the dark outline, the other the light one, a tie gives the user's team the light one.
   Each team keeps its outline for the whole game. ---------- */
const OLN_D='#0b0f1a',OLN_L='#f4f4f8';
const hx6=h=>typeof h==='string'&&/^#[0-9a-fA-F]{6}$/.test(h)?h:'#808080';
const lin1=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
const rLum=h=>{const[r,g,b]=hexRGB(hx6(h)).map(lin1);return .2126*r+.7152*g+.0722*b};
const cRat=(a,b)=>{const x=rLum(a),y=rLum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const lab76=h=>{const[r,g,b]=hexRGB(hx6(h)).map(lin1);const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,X=f((.4124*r+.3576*g+.1805*b)/.95047),Y=f(.2126*r+.7152*g+.0722*b),Z=f((.0193*r+.1192*g+.9505*b)/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]};
const dE76=(a,b)=>{const p=lab76(a),q=lab76(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
/* Machado 2009, severity 1.0, applied in linear RGB */
const CB_M={deutan:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]],protan:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]]};
const cbSim=(h,k)=>{const l=hexRGB(hx6(h)).map(lin1),g=v=>{v=Math.max(0,Math.min(1,v));return Math.round(255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055))};
 return'#'+CB_M[k].map(r=>g(r[0]*l[0]+r[1]*l[1]+r[2]*l[2]).toString(16).padStart(2,'0')).join('')};
/* the smallest color distance between two jerseys in normal, deuteranopia and protanopia vision */
const jClose=(a,b)=>{let m=dE76(a,b);for(const k of['deutan','protan'])m=Math.min(m,dE76(cbSim(a,k),cbSim(b,k)));return m};
/* the pure outline rule: returns the two outline colors; userIsA decides an exact tie */
function outlineRule(a,b,userIsA){
 const la=rLum(a.jersey.main),lb=rLum(b.jersey.main);
 const aLight=la>lb?false:la<lb?true:!!userIsA;
 return{a:aLight?OLN_L:OLN_D,b:aLight?OLN_D:OLN_L}}
/* the opponent's second uniform: its AWAY look (secondary color on jersey, pants, helmet and socks), the same one the wardrobe builds; made in memory, never stored */
function awayUni(u,col){const c=col&&col.c&&col.d?col:{c:u.jersey.main,d:u.jersey.main},ink=lum(hx6(c.d))>150?'#1a1a22':'#f4f4f8';
 return{helmet:{shell:c.d,stripe:c.c,mask:'#cfd3dc',logo:c.c},jersey:{main:c.d,trim:c.c,number:ink},pants:{main:c.d,stripe:c.c},socks:{main:c.d,stripe:c.c},shoes:u.shoes,gloves:u.gloves,outline:u.outline}}
function oppAlt(o,u,col,me){
 try{const t=S.lg&&o&&o.id!=null?S.lg.teams[o.id]:null,w=t&&t.wd;
  if(w&&w.jersey&&w.jersey.length>1&&w.sel){const g=(k,i)=>w[k][Math.min(i,w[k].length-1)],worn=w.sel.jersey;
   /* v2.38: the other of HOME / AWAY, or its WHITE uniform (a style made from the colors and named WHITE); the one farthest from the user's jersey, the lower one on a tie */
   const c=[0,1];w.jersey.forEach((x,i)=>{if(i>1&&x&&x.a&&x.n==='WHITE')c.push(i)});
   let best=-1,bd=-1;c.forEach(i=>{if(i===worn||i>=w.jersey.length)return;const d=me&&me.jersey?jClose(me.jersey.main,w.jersey[i].main):0;if(d>bd+1e-9){bd=d;best=i}});
   if(best<0)best=worn===0?1:0;
   return{helmet:g('helmet',best),jersey:g('jersey',best),pants:g('pants',best),socks:g('socks',best),gloves:w.gloves,shoes:w.shoes,outline:u.outline}}}catch(e){}
 return awayUni(u,col)}
/* the guard: when the two jerseys are too close (delta E under 25), use the alternate; if both fail keep the farther one. Pure; the user's uniform is never an input to change. */
function uniFix(me,op,alt,on){
 const m0=jClose(me.jersey.main,op.jersey.main);
 if(!on||m0>=25||!alt)return{u:op,sw:false,dE:m0};
 const m1=jClose(me.jersey.main,alt.jersey.main);
 return m1>=25||m1>m0?{u:alt,sw:true,dE:m1}:{u:op,sw:false,dE:m0}}
/* TEAM COLOR AUTO-FIX, a per-device preference: localStorage 'pixelPigskin.autofix' = {v:1,on:0|1}; default ON; missing or unreadable = ON; blocked storage keeps it in memory; never saved anywhere else */
const AF_KEY='pixelPigskin.autofix';let afCur=1,afLoaded=false;
function afLoad(){afLoaded=true;try{const o=JSON.parse(localStorage.getItem(AF_KEY)||'null');if(o&&o.v===1&&(o.on===0||o.on===1))afCur=o.on}catch(e){}}
function afIsOn(){if(!afLoaded)afLoad();return afCur===1}
let RUNU=null;
/* v2.46: when the pair is STILL under delta E 25 after the second uniform, the opponent wears its WHITE look if that is further from your jersey (yours never changes). A style named WHITE in its wardrobe is used as it is; otherwise white with its color as the trim, made in memory like the second uniform. */
function whiteLook(o,u,col){try{const t=S.lg&&o&&o.id!=null?S.lg.teams[o.id]:null,w=t&&t.wd;
  if(w&&w.jersey){const i=w.jersey.findIndex((x,k)=>k>1&&x&&x.a&&x.n==='WHITE');if(i>=0){const g=(k)=>w[k][Math.min(i,w[k].length-1)];return{helmet:g('helmet'),jersey:g('jersey'),pants:g('pants'),socks:g('socks'),gloves:w.gloves,shoes:w.shoes,outline:u.outline}}}
  const c=col&&col.c&&col.d?col:{c:u.jersey.main,d:u.jersey.main},m=czMk('#ffffff',c.c,'WHITE');return{helmet:m.helmet,jersey:m.jersey,pants:m.pants,socks:m.socks,gloves:u.gloves,shoes:u.shoes,outline:u.outline}}catch(e){return null}}
function unisSet(){
 try{const me=S.uni,o0=G.opp.uni||defaultUni(G.oc,true),af=afIsOn()&&!G.online;let fx=uniFix(me,o0,oppAlt(G.opp,o0,G.oc,me),af);   /* v3.58: online the room decides (olGuestAlt), never this phone's setting */
  if(af&&fx.dE<25){const wl=whiteLook(G.opp,o0,G.oc);if(wl){const d=jClose(me.jersey.main,wl.jersey.main);if(d>fx.dE+1e-9)fx={u:wl,sw:true,dE:d}}}
  const ol=outlineRule(me,fx.u,true);
  RUNU={g:G,me:Object.assign({},me,{outline:ol.a}),opp:Object.assign({},fx.u,{outline:ol.b}),sw:fx.sw,dE:fx.dE}}catch(e){RUNU=null}
 resetSprites()}
function uniOf(side){
 if(RUNU&&RUNU.g===(G.lvr||G)&&!(typeof DS!=='undefined'&&DS.on))return side==='me'?RUNU.me:RUNU.opp;
 return side==='me'?S.uni:G.opp.uni}
