/* Pixel Pigskin: sprites.js (PPSPR), the player art, look 2: CLEAN (board #450, owner's pick, Dec 25 2026), with the styles of MY TEAM (Dec 28 2026).
   A dark ink line round the whole man, light from above, a helmet logo in LOGO COLOR, sleeve and side numbers, a full cage, a true 3-point stance, and real back figures.
   In here: skin tones, the skeleton and poses, the uniform palette, the figure makers (side, front and back), the pose leans (tackled fall, dive, missed-tackle lunge, locked lineman), the pick jump, the ground shadow and the ball.
   Standalone: it reads no game globals, so the game builds it in (build.sh, before ps.js) and the play pack's SPRITES view and the lab load this
   same file (D:\Pigskin\src\sprites.js); nobody keeps a copy. It sets PPSPR (and window.PPSPR). The game's caches and side/uniform choices stay
   in ps.js (figBmp, figPv, figFront, figSide) and drawP (p4-play.js) works out the pose clocks from the play, then draws through PPSPR.player.
   LIGHTER (version 6, board #632, the owner's pick): no black outline; see bitmap().
   LOGOS (version 5): helmet.art = 'M' 'star' 'ball' 'dia' 'plus' 'peak' 'bolt' 'spark' 'shield' 'burst' 'crown' 'crest' (rt.js's ids), helmet.letter = the letter for 'M', helmet.bare = 1 for no stripe.
   No art, or a name it doesn't know = the wing. Letters are strokes, no font. A man facing left keeps his letter the right way round.
   STYLES (since version 4, board #593): helmet.look, jersey.look and pants.look = 'matte' | 'metal' | 'chrome' | 'camo' | 'pixel' | 'carbon' | 'fade' | 'pin' | 'tiger' | 'ice' | 'hex' (the names of teamart.js).
   No look, or a name it doesn't know = plain cloth, pixel for pixel as version 2. The second colour is the piece's own: helmet.stripe, jersey.trim, pants.stripe. The sleeves follow the jersey when they have its colour.
   TWO STRIPE COLORS ON THE HELMET (version 8, Dec 30 2026): helmet.stripe2 = the second stripe color, down the middle of a wider stripe; helmet.edge = 1: the other way round, stripe in the middle and stripe2 outside. None given = as before, pixel for pixel.
   TWO COLORS AND STRIPES (version 7, Dec 29 2026): helmet.second, jersey.second, pants.second = the second colour of fade, pin, tiger, camo, pixel, carbon, ice, hex (none = as before); socks.lines, jersey.lines = 'none' | 'one' | 'two' | 'three' | 'wide' | 'half' (none given = the one band of before); jersey.band = the colour of the sleeve stripes (else the trim).
   A greenish uniform gets a pale line all round (grass(), EDGE). The helmet logo is T.badge as big as in version 6.
   CALLS: make(u,skin,pose,ph,face,R,sc,mk) -> {c,ax,ay}  (u = a uniform, skin = SK[tone][0], pose stand|ready|p3|run, ph 0..1 run phase in 8ths,
          face 1 right / -1 left, R device px per game unit, sc scale (default SCALE), mk 1 = the COLOR HELP helmet ring);
          frontMake(u,skin,pose,ph,back,ppu); lean(kind,t,dir,fs) -> {ang,ox} for 'fall' | 'dive' | 'miss' | 'lock' (t = seconds; for 'lock' the wobble phase);
          jump(t) -> the pick jump height in game units; player(ctx,x,y,R,o) draws one figure and its shadow (x,y = the feet in game units on the
          canvas, o = {b: a make() bitmap, ang, ox, jump, alpha, src (a tinted copy of b.c)}); ball(ctx,x,y,z) with ctx in game units. */
var PPSPR=(function(){
'use strict';
const T={badge:.74,L1:3.7,L2:3.5,TO:4.5,UA:2.7,FA:2.5,neck:2.45,stride:0.88,rlean:0.28,leg:1.65,arm:1.3,body:1.0,pads:1.0,head:0.9,hand:1.35,belt:0.8,pstripe:0.6,hstripe:0.75,mask:0.5,logo:1,num:0.55,tv:0.85,eye:1,gloss:0.35,seam:0.2,seamK:0.25,shade:0.17,hi:0.2,line:0.42,ink:'#0d1220'};
const SK=[['#f1c9a0','#d9a97c'],['#c68c5f','#a96f45'],['#8a5a3b','#6e4429']];
const hx7=h=>typeof h==='string'&&/^#[0-9a-fA-F]{6}$/.test(h);const hx6=h=>typeof h==='string'&&/^#[0-9a-fA-F]{6}$/.test(h)?h:'#808080',fgHx=(v,d)=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v:d;
const FG_OL={w:.45,col:c=>shK(c,.5)};
const SCALE=1.15,FG_W=22,FG_H=24,FG_AX=11,FG_AY=22,FRB={W:14,H:20,AX:7,AY:19},FGSH=[5.75,1.3,.2],PI=Math.PI;
const shK=(h,k)=>{const n=parseInt(hx6(h).slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return'#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('')};
const lum=h=>{const n=parseInt(hx6(h).slice(1),16);return(.3*((n>>16)&255)+.59*((n>>8)&255)+.11*(n&255))/255};
const mix=(a,b,t)=>{const p=h=>{const n=parseInt(hx6(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]},A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* light and dark steps that also work on white and on black cloth */
const dk=(h,t)=>mix(h,lum(h)>.8?'#5b6b86':'#070a16',t);
const LOOKS=['matte','metal','chrome','camo','pixel','carbon','fade','pin','tiger','ice','hex'];
function fgPal(u,tone){const h=u.helmet,j=u.jersey,H=hx6(h.shell),J=hx6(j.main),SL=fgHx(j.sleeve,J),P=hx6(u.pants.main),S=hx6(u.socks.main),t=hx6(j.trim),G=hx6(u.gloves||j.trim),B=hx6(u.shoes),Q=hx6(u.pants.stripe),C=hx6(u.socks.stripe),HS=hx6(h.stripe);
 return Object.assign({H,hk:shK(H,.78),hl:shK(H,1.16),hs:HS,m:hx6(h.mask),lg:fgHx(h.logo,HS),J,jl:shK(J,1.18),jk:shK(J,.78),t,tb:fgHx(j.band,t),tk:shK(t,.78),n:fgHx(j.number,t),sl:SL,slk:shK(SL,.76),P,pk:shK(P,.74),q:Q,qk:shK(Q,.78),S,sk:shK(S,.78),c:C,ck:shK(C,.78),g:G,gk:shK(G,.78),b:B,bk:shK(B,.78),skin:tone,skd:shK(tone,.8),e:'#1a1a1a'},hx7(h.stripe2)&&{h3:h.stripe2,he:h.edge?1:0},LOOKS.includes(h.look)&&{lh:h.look,h2:fgHx(h.second,'')},Object.prototype.hasOwnProperty.call(ART,h.art)&&{art:h.art,ltr:GLY[String(h.letter||'M').toUpperCase()[0]]?String(h.letter||'M').toUpperCase()[0]:'M'},h.bare&&{ns:1},LOOKS.includes(j.look)&&{lj:j.look,j2:fgHx(j.second,'')},LOOKS.includes(u.pants.look)&&{lp:u.pants.look,p2:fgHx(u.pants.second,'')},{ss:STR[u.socks.lines]?u.socks.lines:'',as:STR[j.lines]?j.lines:''})}
const L1=T.L1,L2=T.L2,TO=T.TO,UA=T.UA,FA=T.FA;
const POSES={
 stand:{lean:.08,hd:.04,tilt:0,legs:[[.20,.12],[-.16,.06]],arms:[[.12,.42],[-.16,.12]]},
 ready:{lean:.62,hd:.36,tilt:.02,legs:[[.98,1.22],[.12,.72]],arms:[[.55,1.45],[.25,1.2]]},
 p3:{lean:1.34,hd:1.04,tilt:.22,legs:[[1.22,1.46],[.10,.98]],arms:[[.1,.1],[-.35,.9]],down:1}};
function run(ph){const p=ph*PI*2,legs=[],arms=[],st=T.stride;
 for(let i=0;i<2;i++){const q=p+i*PI,c=Math.cos(q),s=Math.sin(q);legs.push([st*c+.16,.22+1.25*Math.max(0,-s)+.18*Math.max(0,-c)])}
 for(let i=0;i<2;i++){const q=p+i*PI,c=-Math.cos(q);arms.push([.95*c-.05,.95*c+1.5+.15*c])}
 return{lean:T.rlean,hd:.16,tilt:.02,legs,arms,lift:.8*(1-Math.abs(Math.cos(p)))}}
function fgSolve(kind,ph){
 const P=kind==='run'?run(ph):POSES[kind]||POSES.stand,hip={x:0,y:0},sh={x:TO*Math.sin(P.lean),y:-TO*Math.cos(P.lean)},hd=P.hd,nk=T.neck,head={x:sh.x+nk*Math.sin(hd),y:sh.y-nk*Math.cos(hd)};
 const legs=P.legs.map(([a,b])=>{const k={x:L1*Math.sin(a),y:L1*Math.cos(a)},bb=a-b,an={x:k.x+L2*Math.sin(bb),y:k.y+L2*Math.cos(bb)};
  const t=Math.max(-.25,Math.min(.95,-bb*.6)),heel={x:an.x-.9*Math.cos(t),y:an.y-.9*Math.sin(t)+.2},toe={x:an.x+1.9*Math.cos(t),y:an.y+1.9*Math.sin(t)+.2};return{k,an,heel,toe,t}});
 const arms=P.arms.map(([u,f])=>{const e={x:sh.x+UA*Math.sin(u),y:sh.y+UA*Math.cos(u)};return{e,w:{x:e.x+FA*Math.sin(f),y:e.y+FA*Math.cos(f)}}});
 let low=-1e9,minx=1e9,maxx=-1e9;legs.forEach(l=>{low=Math.max(low,l.heel.y+.5,l.toe.y+.5)});
 if(P.down){const w={x:sh.x+.9,y:low-1.15};arms[0]={e:{x:(sh.x+w.x)/2-.35,y:(sh.y+w.y)/2},w}}   /* the 3-point hand is on the grass */
 [hip,sh,head,{x:head.x+3.2,y:0},{x:head.x-3,y:0}].forEach(p=>{minx=Math.min(minx,p.x);maxx=Math.max(maxx,p.x)});legs.forEach(l=>[l.k,l.an,l.heel,l.toe].forEach(p=>{minx=Math.min(minx,p.x);maxx=Math.max(maxx,p.x)}));arms.forEach(a=>[a.e,a.w].forEach(p=>{minx=Math.min(minx,p.x);maxx=Math.max(maxx,p.x)}));
 return{P,hip,sh,head,legs,arms,tx:-(minx+maxx)/2,ty:-low-(P.lift||0),tilt:P.tilt||0}}
/* ---- shapes ---- */
const F=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
function smooth(c,p){const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.beginPath();const s=m(p[n-1],p[0]);c.moveTo(s[0],s[1]);for(let i=0;i<n;i++){const q=m(p[i],p[(i+1)%n]);c.quadraticCurveTo(p[i][0],p[i][1],q[0],q[1])}c.closePath()}
function poly(c,p){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath()}
function limbP(c,a,b,wa,wb){const an=Math.atan2(b.y-a.y,b.x-a.x);c.beginPath();c.arc(a.x,a.y,wa/2,an+PI/2,an-PI/2);c.arc(b.x,b.y,wb/2,an-PI/2,an+PI/2);c.closePath()}
const seam=(c,col)=>{if(T.seam){c.lineJoin='round';c.lineWidth=T.seam*2;c.strokeStyle=dk(col,T.seamK);c.stroke()}};
const fill=(c,col,sm)=>{if(sm)seam(c,col);c.fillStyle=col;c.fill()};
function limb(c,a,b,wa,wb,col,sm){limbP(c,a,b,wa,wb);fill(c,col,sm)}
/* STRIPES of a sock (s, knee to ankle) and a sleeve (a, shoulder to elbow): where the bands lie along the limb */
const STR={none:{s:[],a:[]},one:{s:[[.5,.66]],a:[[.74,1.02]]},two:{s:[[.36,.5],[.64,.78]],a:[[.44,.62],[.82,1.02]]},three:{s:[[.3,.42],[.52,.64],[.74,.86]],a:[[.3,.44],[.58,.72],[.86,1.02]]},wide:{s:[[.4,.76]],a:[[.52,1.02]]},half:{s:[[.1,.58]],a:[[.1,1.02]]}};
function bands(c,id,w,a,b,t0,t1,wa,wb,col){if(!id){band(c,a,b,t0,t1,wb,col);return}c.save();limbP(c,a,F(a,b,w==='a'?.86:1),wa,wb*(w==='a'?1.02:1));c.clip();STR[id][w].forEach(q=>band(c,a,b,q[0],q[1]+(w==='a'&&q[1]>1?.3:0),wa*1.6,col));c.restore()}
/* a band across a limb */
function band(c,a,b,t0,t1,w,col){const p=F(a,b,t0),q=F(a,b,t1);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.lineWidth=w;c.lineCap='butt';c.strokeStyle=col;c.stroke()}
/* light from above and in front, shade below and behind, painted only on what is already there */
function light(c,p,q,k){const g=c.createLinearGradient(p[0],p[1],q[0],q[1]);if(!g)return;g.addColorStop(0,'rgba(255,255,255,'+T.hi*k+')');g.addColorStop(.42,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(8,12,34,0)');g.addColorStop(1,'rgba(8,12,34,'+T.shade*k+')');c.fillStyle=g;c.fill()}
/* ---- styles: the pattern of a piece, in its own frame: a = up along the piece (0 to L), b = across it (-W to W). The caller has clipped to the piece and turned the canvas.
   A man is 25 to 60 screen pixels tall, so every pattern is a few big shapes: they must read as a style, not as noise. D = the far side's darker colours ---- */
const CAMO=[[.2,-1.5,1.5,.9,.3],[1.5,1.3,1.35,.85,-.4],[2.9,-1.1,1.5,.8,.2],[4.1,1.0,1.4,.8,-.2],[5.3,-1.2,1.2,.8,.4]],CAMO2=[[1.0,-.2,.8,.5,.5],[2.3,.8,.9,.5,-.3],[3.6,-.4,.85,.5,.2],[.2,1.5,.8,.5,0],[4.9,.2,.8,.45,-.4],[2.0,-1.9,.8,.5,.3]];
const PIX='1021002120110201210021012001120210012',SHARD=[[0,-3,1.9,-2.2,1.2,.1,1],[0,.2,1.4,1.0,.2,2.7,-1],[1.5,.3,3.3,1.2,1.7,3,1],[1.9,-2.7,3.8,-1.5,2.4,.2,-1],[3.1,.4,5.2,.2,4.1,2.6,-1],[3.7,-2.9,5.8,-1.6,4.3,.2,1]];
function tex(c,st,col,alt,L,W,D,helm,two){D=D||(x=>x);const rc=(a,b,h,w,k)=>{c.fillStyle=D(k);c.fillRect(a,b,h,w)},ell=(q,k)=>{c.fillStyle=D(k);q.forEach(e=>{if(e[0]-1<L){c.beginPath();c.ellipse(e[0],e[1],e[3],e[2],e[4],0,7);c.fill()}})};
 const gr=(x0,y0,x1,y1,S)=>{const g=c.createLinearGradient(x0,y0,x1,y1);if(!g)return;S.forEach(q=>g.addColorStop(q[0],D(q[1])));c.fillStyle=g;c.fillRect(-1.5,-W-1,L+3,W*2+2)},dark=lum(col)<.13;
 if(BOLD){const dk2=lum(col)<.13,A=two||(dk2?mix(col,'#ffffff',.42):dk(col,.72)),B=two?mix(two,col,.5):mix(col,'#ffffff',dk2?.62:.6);
  if(st==='camo'){ell([[.1,-1.5,1.7,1.25,.3],[2.4,1.1,1.75,1.2,-.3],[4.9,-1.0,1.7,1.15,.2]],A);ell([[1.6,-1.4,1.0,.7,.3],[4.1,1.6,1.0,.7,-.2]],B);return}
  if(st==='pixel'){const g=1.5;let i=0;for(let a=-.3;a<L+.4;a+=g)for(let b=-W-.1;b<W+.2;b+=g){const v='A.BA.A.AB.A.'[i++%12];if(v!=='.')rc(a,b,g+.04,g+.04,v==='A'?A:B)}return}
  if(st==='hex'){const h=1.02,v=h*.866;let i=0;c.fillStyle=D(two||(lum(col)>.7?dk(col,.42):mix(col,'#ffffff',.5)));for(let a=.1;a<L+1;a+=h*1.75,i++)for(let b=-W+(i%2)*v*1.15;b<W+v;b+=v*2.3){c.beginPath();for(let k=0;k<6;k++){const t=k*PI/3;c[k?'lineTo':'moveTo'](a+h*Math.cos(t),b+h*Math.sin(t))}c.closePath();c.fill()}return}
  if(st==='ice'){[[[-.4,-3],[2.7,-3],[.9,1.2]],[[1.6,3],[4.6,3],[3.4,-1.4]],[[4.2,-3],[6.4,-3],[5.4,.8]]].forEach(q=>{poly(c,q);c.fillStyle=D(two||(lum(col)>.7?mix(col,'#58b4e6',.7):mix(col,'#eaf8ff',.86)));c.fill()});return}
  if(st==='tiger'){c.fillStyle=D(two||(lum(col)<.22?alt:dk(col,.9)));for(let a=-.1,i=0;a<L+.9;a+=1.62,i++){const s=i%2?1:-1;c.beginPath();c.moveTo(a-.62,s*(W+.6));c.lineTo(a+.1,-s*W*1.05);c.lineTo(a+.82,s*(W+.6));c.closePath();c.fill()}return}
  if(st==='metal'){gr(L,W,0,-W,[[0,dk(col,.18)],[.3,col],[.42,mix(col,'#ffffff',.85)],[.55,mix(col,'#ffffff',.85)],[.68,col],[1,dk(col,.5)]]);return}
  if(st==='pin'){c.fillStyle=D(alt);for(let b=-W+.75;b<W;b+=1.55)c.fillRect(-1.5,b,L+3,.5);return}
  if(st==='carbon'){rc(-1.5,-W-1,L+3,W*2+2,two?col:dk2?mix(col,'#ffffff',.08):dk(col,.62));const g=1.05;let j=0;for(let a=-.6;a<L+.6;a+=g,j++)for(let b=-W-.4+(j%2)*g;b<W+.4;b+=g*2)rc(a,b,g,g,two||(dk2?mix(col,'#ffffff',.34):dk(col,.28)));return}}
 if(st==='chrome'){gr(L,0,0,0,[[0,mix(col,'#ffffff',.72)],[.2,mix(col,'#ffffff',.3)],[.43,mix(col,'#ffffff',.88)],[.5,dk(col,.66)],[.74,dk(col,.1)],[1,mix(col,'#ffffff',.5)]])}
 else if(st==='metal'){gr(L,W,0,-W,[[0,mix(col,'#ffffff',.2)],[.3,mix(col,'#ffffff',.62)],[.46,col],[.66,mix(col,'#ffffff',.26)],[1,dk(col,.42)]])}
 else if(st==='camo'){ell(CAMO,two||(dark?mix(col,'#ffffff',.34):dk(col,.62)));ell(CAMO2,two?mix(two,col,.5):dark?mix(col,'#ffffff',.17):mix(col,'#ffffff',.32))}
 else if(st==='pixel'){const g=.82;let i=0;for(let a=-.4;a<L+.4;a+=g)for(let b=-W-.2;b<W+.2;b+=g){const v=PIX[(i*7+(i>>3))%PIX.length];i++;if(v==='1')rc(a,b,g+.04,g+.04,two||(dark?mix(col,'#ffffff',.26):dk(col,.66)));else if(v==='2')rc(a,b,g+.04,g+.04,two?mix(two,col,.5):mix(col,'#ffffff',dark?.12:.3))}}
 else if(st==='carbon'){rc(-1.5,-W-1,L+3,W*2+2,two?col:dark?mix(col,'#ffffff',.1):dk(col,.3));const g=.62;let j=0;for(let a=-.6;a<L+.6;a+=g,j++)for(let b=-W-.4+(j%2)*g;b<W+.4;b+=g*2)rc(a,b,g,g,two||(dark?mix(col,'#ffffff',.3):dk(col,.68)))}
 else if(st==='fade'){if(helm)gr(0,W,0,-W,[[.2,col],[.85,alt]]);else gr(L,0,0,0,[[.22,col],[.95,alt]])}
 else if(st==='pin'){c.fillStyle=D(alt);for(let b=-W+.35;b<W;b+=1.12)c.fillRect(-1.5,b,L+3,.27)}
 else if(st==='tiger'){c.fillStyle=D(two||(lum(col)<.22?alt:dk(col,.88)));let i=0;for(let a=.1;a<L+.6;a+=.92,i++){const s=i%2?1:-1,w=W*(i%3?1.25:1.0);c.beginPath();c.moveTo(a-.05,s*(W+.5));c.quadraticCurveTo(a+.1,s*W*.4,a-.55,s*(W-w));c.quadraticCurveTo(a+.55,s*W*.35,a+.55,s*(W+.5));c.closePath();c.fill()}}
 else if(st==='ice'){SHARD.forEach(q=>{poly(c,[[q[0],q[1]],[q[2],q[3]],[q[4],q[5]]]);c.fillStyle=D(q[6]>0?two||mix(col,'#eaf8ff',.62):dk(col,.26));c.fill()});c.lineWidth=.26;c.strokeStyle=D('#eaf8ff');c.beginPath();[[0,-2.6,2.6,.2],[2.6,.2,1.4,2.8],[2.6,.2,5.6,-1.4]].forEach(q=>{c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])});c.stroke()}
 else if(st==='hex'){const h=.78,v=h*.866;c.lineWidth=.24;c.strokeStyle=D(two||(lum(col)<.5?mix(col,'#ffffff',.5):dk(col,.5)));c.beginPath();let i=0;for(let a=0;a<L+1;a+=h*1.5,i++)for(let b=-W-v+(i%2)*v;b<W+v;b+=v*2){for(let k=0;k<6;k++){const t=k*PI/3;c[k?'lineTo':'moveTo'](a+h*Math.cos(t),b+h*Math.sin(t))}c.closePath()}c.stroke()}}
let BOLD=false;const FULL=2.4;   /* from this many screen pixels a game unit the man wears the full pattern (a PC, a man zoomed in); below it the bold one (phones and iPads: 1.1 to 2.3) */
const small=k=>{BOLD=k/((typeof devicePixelRatio==='number'&&devicePixelRatio)||1)<FULL};
const PLN=st=>st&&st!=='matte';
/* paint a style on the piece whose outline is path(); o = the frame's zero, u = its up direction */
function wear(c,st,path,o,u,col,alt,L,W,D,helm,two){if(!PLN(st))return;c.save();path();c.clip();c.transform(u[0],u[1],-u[1],u[0],o[0],o[1]);tex(c,st,col,two||alt,L,W,D,helm,two);c.restore()}
const wearLimb=(c,st,a,b,wa,wb,col,alt,D,two)=>{if(!PLN(st))return;const l=Math.hypot(a.x-b.x,a.y-b.y)||1;wear(c,st,()=>limbP(c,a,b,wa,wb),[b.x,b.y],[(a.x-b.x)/l,(a.y-b.y)/l],col,alt,l+wa/2,wa/2,D,0,two)};
const plate=pl=>Math.abs(lum(pl.J)-lum(pl.n))>.2?pl.J:dk(pl.n,.8);   /* behind a number on a patterned jersey */
const LK=st=>st==='matte'?.45:st==='chrome'||st==='metal'?.55:1;
function leg(c,l,hip,pl,far){const k=l.k,an=l.an,f=far?.15:0,D=x=>far?dk(x,f):x,W=T.leg,below=F(k,an,.18);
 limbP(c,F(k,an,.1),an,W*1.42,W*1.0);fill(c,D(pl.S),1);
 bands(c,pl.ss,'s',k,an,.5,.62,W*1.6,W*1.24,D(pl.c));
 const t=l.t,d=[Math.cos(t),Math.sin(t)],n=[-d[1],d[0]],P=(a,b)=>[an.x+d[0]*a+n[0]*b,an.y+d[1]*a+n[1]*b];
 smooth(c,[P(-1.05,-.35),P(-.1,-.75),P(.7,-.5),P(1.7,-.05),P(2.0,.5),P(1.6,.74),P(-1.05,.74),P(-1.2,.3)]);fill(c,D(pl.b),1);
 poly(c,[P(-1,.5),P(1.75,.5),P(1.6,.76),P(-.95,.76)]);c.fillStyle=lum(pl.b)>.5?dk(pl.b,.5):'#8f96a3';c.fill();
 /* the pants: thigh into knee */
 limbP(c,hip,k,W*1.98,W*1.42);if(T.seam)seam(c,D(pl.P));limbP(c,k,below,W*1.42,W*1.34);if(T.seam)seam(c,D(pl.P));
 limbP(c,k,below,W*1.42,W*1.34);fill(c,D(pl.P));limbP(c,hip,k,W*1.98,W*1.42);fill(c,D(pl.P));wearLimb(c,pl.lp,hip,k,W*1.98,W*1.42,pl.P,pl.q,D,pl.p2);if(!far){limbP(c,hip,k,W*1.98,W*1.42);light(c,[hip.x+1,hip.y-1],[k.x-1,k.y+1.2],.8*LK(pl.lp))}
 if(!far){c.beginPath();c.moveTo(hip.x,hip.y);c.lineTo(k.x,k.y);c.lineTo(below.x,below.y);c.lineWidth=T.pstripe;c.lineCap='butt';c.lineJoin='round';c.strokeStyle=pl.q;c.stroke()}}
function arm(c,s,a,pl,far){const D=x=>far?dk(x,.15):x,W=T.arm;
 limb(c,a.e,a.w,W*1.22,W*.95,D(pl.skin),1);
 const h=F(a.e,a.w,1.12);limb(c,F(a.e,a.w,.93),h,T.hand,T.hand*1.05,D(pl.g),1);
 {const q=F(s,a.e,.86),w=W*(far?1.7:1.95),st=pl.sl===pl.J?pl.lj:'';limb(c,s,q,w,W*1.4,D(pl.sl),1);wearLimb(c,st,s,q,w,W*1.4,pl.J,pl.t,D,pl.j2);if(!far){limbP(c,s,q,w,W*1.4);light(c,[s.x+.4,s.y-1.3],[a.e.x-.6,a.e.y+.8],LK(st))}}
 bands(c,pl.as,'a',s,a.e,.74,1.02,W*1.95,W*1.4,D(pl.tb));
 if(!far&&T.tv){const m=F(s,a.e,.22),r=Math.atan2(a.e.y-s.y,a.e.x-s.x)-PI/2;c.save();c.translate(m.x,m.y);c.rotate(r);if(PLN(pl.lj)&&pl.sl===pl.J){c.fillStyle=plate(pl);c.fillRect(-.9*T.tv,-1.05*T.tv,1.8*T.tv,2*T.tv)}c.fillStyle=pl.n;c.fillRect(-.62*T.tv,-.8*T.tv,.44*T.tv,1.5*T.tv);c.fillRect(.18*T.tv,-.8*T.tv,.44*T.tv,1.5*T.tv);c.restore()}}
function dome(c){c.beginPath();c.moveTo(2.55,-.62);c.bezierCurveTo(2.3,-2.3,.9,-3.0,-.5,-2.95);c.bezierCurveTo(-2.2,-2.85,-3.15,-1.6,-3.1,-.05);c.bezierCurveTo(-3.08,.9,-2.8,1.6,-2.35,2.15);c.bezierCurveTo(-1.5,2.35,-.6,2.3,.15,2.62);c.bezierCurveTo(.75,2.7,1.0,2.2,.95,1.6);c.bezierCurveTo(.9,1.0,.75,.5,1.05,-.05);c.bezierCurveTo(1.45,-.5,2.0,-.62,2.55,-.62);c.closePath()}
/* ---- the helmet's logo (version 5): helmet.art = one of MY TEAM's logos, on a circle of radius 10. No art, or a name it doesn't know = the wing ---- */
const ART={star:[[0,-10],[3.2,-3.5],[10,-3.2],[4.8,1.4],[6.4,8.8],[0,4.8],[-6.4,8.8],[-4.8,1.4],[-10,-3.2],[-3.2,-3.5]],dia:[[0,-10],[8,0],[0,10],[-8,0]],plus:[[-3.2,-9.5],[3.2,-9.5],[3.2,-3.2],[9.5,-3.2],[9.5,3.2],[3.2,3.2],[3.2,9.5],[-3.2,9.5],[-3.2,3.2],[-9.5,3.2],[-9.5,-3.2],[-3.2,-3.2]],
 peak:[[-10,8],[-3.4,-4.5],[-.6,-.8],[3,-9],[10,8]],bolt:[[4,-10.5],[-7.5,2],[-1.2,2],[-4,10.5],[7.5,-3],[1.4,-3]],spark:[[0,-11],[3,-3],[11,0],[3,3],[0,11],[-3,3],[-11,0],[-3,-3]],
 shield:[[-8,-8.2],[0,-10],[8,-8.2],[8,0],[5.6,6],[0,10],[-5.6,6],[-8,0]],burst:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>{const r=i%2?5.6:10.5,a=i*Math.PI/8-Math.PI/2;return[Math.cos(a)*r,Math.sin(a)*r]}),crown:[[-8.6,8],[-10,-6.5],[-4.8,-.8],[0,-9.5],[4.8,-.8],[10,-6.5],[8.6,8]],ball:1,crest:1,M:1};
/* block letters and numbers as strokes on x -5..5, y -7..7, so no font is needed and nothing waits for one */
const GLY={A:'-5,7 -5,-3 -2,-7 2,-7 5,-3 5,7|-5,2 5,2',B:'-5,-7 2.5,-7 4.6,-5 4.6,-2 2.5,0 5,2 5,5 3,7 -5,7 -5,-7|-5,0 2.5,0',C:'5,-4 3,-7 -3,-7 -5,-4 -5,4 -3,7 3,7 5,4',D:'-5,-7 1.5,-7 5,-3.5 5,3.5 1.5,7 -5,7 -5,-7',E:'5,-7 -5,-7 -5,7 5,7|-5,0 3,0',F:'5,-7 -5,-7 -5,8.6|-5,0 3,0',G:'5,-4 3,-7 -3,-7 -5,-4 -5,4 -3,7 5,7 5,1 .5,1',H:'-5,-8.6 -5,8.6|5,-8.6 5,8.6|-5,0 5,0',I:'-4,-7 4,-7|0,-7 0,7|-4,7 4,7',J:'5,-8.6 5,4 3,7 -3,7 -5,4 -5,2',K:'-5,-8.6 -5,8.6|5.4,-8.2 -4,.8|-1,-1 5.6,8.2',L:'-5,-8.6 -5,7 5.6,7',M:'-6,8.6 -6,-6.5 0,2.5 6,-6.5 6,8.6',N:'-5,8.6 -5,-6.5 5,6.5 5,-8.6',O:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7',P:'-5,8.6 -5,-7 3,-7 5,-5 5,-.5 3,1.5 -5,1.5',Q:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7|1,2.6 6,8.4',R:'-5,8.6 -5,-7 3,-7 5,-5 5,-1 3,1 -5,1|.5,1 5.4,8.4',S:'5,-4.5 3,-7 -3,-7 -5,-5 -5,-2 -3,0 3,0 5,2 5,5 3,7 -3,7 -5,4.5',T:'-6.4,-7 6.4,-7|0,-7 0,8.6',U:'-5,-8.6 -5,4 -3,7 3,7 5,4 5,-8.6',V:'-5.6,-8.4 0,6.4 5.6,-8.4',W:'-6.6,-8.4 -3.6,6.4 0,-3 3.6,6.4 6.6,-8.4',X:'-5.6,-8.2 5.6,8.2|5.6,-8.2 -5.6,8.2',Y:'-5.6,-8.2 0,0 5.6,-8.2|0,0 0,8.6',Z:'-5.6,-7 4.6,-7 -4.6,7 5.6,7',0:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7',1:'-3.6,-4 0,-6.6 0,7|-4,7 4,7',2:'-5,-4 -3,-7 3,-7 5,-5 5,-2 -5,7 5.6,7',3:'-5,-7 5,-7 .5,-1 3.5,-.5 5,2 5,5 3,7 -3,7 -5,5',4:'3,8.6 3,-7 -5.6,3 6.4,3',5:'5,-7 -4.6,-7 -4.6,-1 3,-1 5,1 5,5 3,7 -5,7',6:'4.6,-5.5 3,-7 -3,-7 -5,-4 -5,5 -3,7 3,7 5,5 5,1.5 3,-.5 -5,-.5',7:'-5.6,-7 5,-7 -1.5,8.6',8:'-3,0 -4.6,-2 -4.6,-5 -3,-7 3,-7 4.6,-5 4.6,-2 3,0 -3,0 -5,2 -5,5 -3,7 3,7 5,5 5,2 3,0',9:'-4.6,5.5 -3,7 3,7 5,4 5,-5 3,-7 -3,-7 -5,-5 -5,-1.5 -3,.5 5,.5'};
function badge(c,pl,big){const k=pl.art,g=(big?1.72:1.9)*T.badge/10,ink=dk(pl.H,lum(pl.H)<.12?.85:.6);c.save();c.translate(-.72,-.02);c.scale(g*(pl.fx<0&&k==='M'?-1:1),g);c.rotate(k==='M'?0:.04);c.lineJoin='miter';c.lineCap='butt';
 const edge=big?2.6:2;
 if(k==='M'){const q=()=>{c.beginPath();GLY[pl.ltr].split('|').forEach(t=>t.split(' ').forEach((p,i)=>{const[x,y]=p.split(',');i?c.lineTo(+x*1.06,+y*1.02):c.moveTo(+x*1.06,+y*1.02)}))};c.miterLimit=3;q();c.lineWidth=4+edge;c.strokeStyle=ink;c.stroke();q();c.lineWidth=big?3.9:4.3;c.strokeStyle=pl.lg;c.stroke()}
 else if(k==='ball'){c.rotate(-.42);c.scale(.88,.88);const e=()=>{c.beginPath();c.moveTo(-11,0);c.quadraticCurveTo(0,-13.5,11,0);c.quadraticCurveTo(0,13.5,-11,0);c.closePath()};e();c.lineWidth=edge;c.strokeStyle=ink;c.stroke();e();c.fillStyle=pl.lg;c.fill();c.save();e();c.clip();c.fillStyle=ink;c.fillRect(-7.4,-9,big?1.7:2.1,18);c.fillRect(big?5.7:5.3,-9,big?1.7:2.1,18);c.restore();if(big){c.fillStyle=ink;c.fillRect(-3,-2.6,6,1.3);[-2,0,2].forEach(x=>c.fillRect(x-.5,-3.8,1,3.6))}}
 else if(k==='crest'){c.beginPath();c.arc(0,0,10,0,7);c.lineWidth=edge;c.strokeStyle='#5c4203';c.stroke();c.fillStyle='#ffd24a';c.fill();poly(c,big?[[0,-7],[6.2,-2],[4,6],[-4,6],[-6.2,-2]]:[[0,-6.4],[6,0],[0,6.4],[-6,0]]);c.fillStyle='#d92626';c.fill()}
 else{poly(c,ART[k]);c.lineWidth=edge;c.strokeStyle=ink;c.stroke();poly(c,ART[k]);c.fillStyle=pl.lg;c.fill()}
 c.restore()}
function head(c,S,pl){c.save();c.translate(S.head.x,S.head.y);c.rotate(S.tilt);c.scale(T.head,T.head);
 c.beginPath();c.ellipse(1.15,.95,1.35,1.6,0,0,7);fill(c,dk(pl.skin,.12),1);
 c.beginPath();c.ellipse(1.4,.05,1.2,.62,.1,0,7);c.fillStyle='rgba(10,8,14,.55)';c.fill();
 if(T.eye){c.beginPath();c.ellipse(1.75,.42,.26,.34,0,0,7);c.fillStyle='#14141a';c.fill()}
 dome(c);fill(c,pl.H,1);wear(c,pl.lh,()=>dome(c),[-.3,2.5],[0,-1],pl.H,pl.hs,5.5,3,null,1,pl.h2);c.save();dome(c);c.clip();
 dome(c);light(c,[1,-3],[-1.2,2.6],1.15*LK(pl.lh));
 if(T.gloss&&pl.lh!=='matte'){c.beginPath();c.ellipse(.75,-1.95,.95,.42,.38,0,7);c.fillStyle='rgba(255,255,255,'+T.gloss+')';c.fill()}
 c.beginPath();c.moveTo(2.6,-1.05);c.bezierCurveTo(2.1,-2.5,.9,-2.75,-.5,-2.75);c.bezierCurveTo(-2.1,-2.65,-2.95,-1.5,-2.95,0);c.lineWidth=pl.h3?1.95:T.hstripe;c.strokeStyle=pl.he?pl.h3:pl.hs;if(!pl.ns)c.stroke();if(pl.h3&&!pl.ns){c.lineWidth=.85;c.strokeStyle=pl.he?pl.hs:pl.h3;c.stroke()}
 c.restore();
 /* the logo: a swept wing in LOGO COLOR */
 if(pl.art)badge(c,pl,!BOLD);else{const g=T.logo;c.save();c.translate(-.85,-.1);c.scale(g,g);poly(c,[[-1.35,.75],[-.5,-.15],[-1.1,-.3],[.2,-.95],[1.35,-1.0],[.95,-.45],[.55,.15],[-.1,.55]]);c.fillStyle=pl.lg;c.fill();c.restore();}
 /* the cage */
 const m=()=>{c.beginPath();c.moveTo(1.9,-.45);c.bezierCurveTo(2.9,.1,3.15,.9,2.85,2.25);c.lineTo(.8,2.1);c.moveTo(.85,1.12);c.lineTo(3.0,1.18)};c.lineCap='round';c.lineJoin='round';
 m();c.lineWidth=T.mask+.42;c.strokeStyle=dk(pl.m,.72);c.stroke();m();c.lineWidth=T.mask;c.strokeStyle=pl.m;c.stroke();
 c.restore()}
function fgDraw(c,S,pl){c.save();c.translate(S.tx,S.ty);
 const hip=S.hip,sh=S.sh,u=[(sh.x-hip.x)/TO,(sh.y-hip.y)/TO],f=[-u[1],u[0]],Q=(a,b)=>[hip.x+u[0]*a+f[0]*b,hip.y+u[1]*a+f[1]*b],pt=q=>({x:q[0],y:q[1]}),W=T.body;
 const s0=pt(Q(TO-.75,.1)),s1=pt(Q(TO-.8,-.1)),dx=s0.x-sh.x,dy=s0.y-sh.y,ar=S.arms.map(a=>({e:{x:a.e.x+dx*.6,y:a.e.y+dy*.6},w:a.w}));
 arm(c,s1,ar[1],pl,true);leg(c,S.legs[1],hip,pl,true);
 smooth(c,[Q(1.1,1.6*W),Q(1.1,-1.6*W),Q(-.4,-2.05*W),Q(-1.5,-1.35*W),Q(-1.5,1.2*W),Q(-.5,1.75*W)]);fill(c,pl.P,1);wear(c,pl.lp,()=>smooth(c,[Q(1.1,1.6*W),Q(1.1,-1.6*W),Q(-.4,-2.05*W),Q(-1.5,-1.35*W),Q(-1.5,1.2*W),Q(-.5,1.75*W)]),Q(-1.6,0),u,pl.P,pl.q,2.8,2.1,null,0,pl.p2);
 leg(c,S.legs[0],hip,pl,false);
 limb(c,pt(Q(TO-.5,.2)),S.head,1.7,1.7,dk(pl.skin,.3),1);
 const body=()=>smooth(c,[Q(-.2,1.75*W),Q(1.3,1.6*W),Q(2.7,2.0*W),Q(TO-.8,2.35*W),Q(TO+.1,1.7*W),Q(TO+.4,.2),Q(TO+.1,-1.6*W),Q(TO-.9,-2.35*W),Q(2.3,-1.95*W),Q(1.0,-1.6*W),Q(-.2,-1.85*W)]);
 body();fill(c,pl.J,1);wear(c,pl.lj,body,Q(-.2,0),u,pl.J,pl.t,TO+.6,2.4,null,0,pl.j2);c.save();body();c.clip();body();light(c,Q(TO+.4,1.6),Q(-.2,-1.6),1.1*LK(pl.lj));
 c.beginPath();let a=Q(-.02,-3),b=Q(-.02,3);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineWidth=T.belt;c.lineCap='butt';c.strokeStyle=pl.t;c.stroke();c.restore();
 /* the side number, on the ribs */
 if(PLN(pl.lj)){c.save();body();c.clip();poly(c,[Q(.6,0),Q(3.1,0),Q(3.1,.7+T.num*2.65),Q(.6,.7+T.num*2.65)]);c.fillStyle=plate(pl);c.fill();c.restore()}const nb=(v)=>{poly(c,[Q(.95,v),Q(2.75,v),Q(2.75,v+T.num),Q(.95,v+T.num)]);c.fillStyle=pl.n;c.fill()};nb(.35);nb(.35+T.num*1.65);
 head(c,S,pl);arm(c,s0,ar[0],pl,false);c.restore()}
/* ---- front and back ---- */
function fgFrontSolve(kind,ph){const P=(x,y)=>({x,y});let G;
 if(kind==='ready')G={ank:[P(-2.4,-.9),P(2.4,-.9)],knee:[P(-2.75,-3.7),P(2.75,-3.7)],hip:[P(-1.3,-6.2),P(1.3,-6.2)],wY:-6.5,wW:3.9,shY:-9.9,shW:6.6,head:P(0,-12.1),neck:.5,elb:[P(-3.75,-7.1),P(3.75,-7.1)],hand:[P(-2.5,-4.7),P(2.5,-4.7)]};
 else if(kind==='p3')G={ank:[P(-2.7,-.9),P(2.7,-.9)],knee:[P(-3.0,-3.1),P(3.0,-3.1)],hip:[P(-1.4,-5.1),P(1.4,-5.1)],wY:-5.4,wW:4.0,shY:-8.0,shW:6.8,head:P(0,-9.3),neck:0,elb:[P(-2.6,-4.0),P(3.7,-5.4)],hand:[P(-1.7,-1.2),P(2.7,-3.7)]};
 else if(kind==='run'){const p=ph*PI*2,lift=[0,1].map(i=>Math.max(0,Math.sin(p+i*PI))),sw=[0,1].map(i=>Math.sin(p+i*PI)),bob=-.5*(1-Math.abs(Math.cos(p)));
  G={ank:[0,1].map(i=>P((i?1:-1)*1.3,-.9-lift[i]*3.0+bob)),knee:[0,1].map(i=>P((i?1:-1)*1.45,-4.5-lift[i]*2.0+bob)),hip:[P(-1.2,-8.0+bob),P(1.2,-8.0+bob)],wY:-8.3+bob,wW:3.8,shY:-12.0+bob,shW:6.6,head:P(0,-14.5+bob),neck:1,elb:[],hand:[],lift};
  [0,1].forEach(i=>{const s=i?1:-1,t=(sw[1-i]+1)/2,e=P(s*3.5,G.shY+.6+2.5-.6*t),an=t*2.3,L=2.05;G.elb.push(e);G.hand.push(P(e.x-s*Math.sin(an)*L,e.y+Math.cos(an)*L))})}
 else G={ank:[P(-1.6,-.9),P(1.6,-.9)],knee:[P(-1.5,-4.4),P(1.5,-4.4)],hip:[P(-1.25,-8),P(1.25,-8)],wY:-8.3,wW:3.8,shY:-12.1,shW:6.6,head:P(0,-14.6),neck:1,elb:[P(-3.6,-9.6),P(3.6,-9.6)],hand:[P(-3.4,-7.4),P(3.4,-7.4)]};
 G.kind=kind;G.ph=ph;return G}
function fgFrontDraw(c,G,pl,ol,back){if(back){backDraw(c,backSolve(G.kind,G.ph),pl);return}c.save();const W=T.leg,ord=G.lift?(G.lift[0]>G.lift[1]?[1,0]:[0,1]):[0,1];
 ord.forEach(i=>{const an=G.ank[i],k=G.knee[i],h=G.hip[i],s=i?1:-1,below=F(k,an,.18);
  limb(c,F(k,an,.1),an,W*1.36,W*1.02,pl.S,1);bands(c,pl.ss,'s',k,an,.46,.58,W*1.6,W*1.2,pl.c);
  smooth(c,[[an.x-1.0,an.y-.4],[an.x+1.0,an.y-.4],[an.x+1.25,an.y+.4],[an.x+1.0,an.y+.76],[an.x-1.0,an.y+.76],[an.x-1.25,an.y+.4]]);fill(c,pl.b,1);
  limbP(c,k,below,W*1.42,W*1.34);seam(c,pl.P);limb(c,h,k,W*1.72,W*1.42,pl.P,1);wearLimb(c,pl.lp,h,k,W*1.72,W*1.42,pl.P,pl.q,null,pl.p2);limbP(c,h,k,W*1.72,W*1.42);light(c,[h.x,h.y-1],[k.x,k.y+1.4],.8*LK(pl.lp));limb(c,k,below,W*1.42,W*1.34,pl.P);wearLimb(c,pl.lp,k,below,W*1.42,W*1.34,pl.P,pl.q,null,pl.p2);
  c.beginPath();c.moveTo(h.x+s*W*.68,h.y+.4);c.lineTo(k.x+s*W*.56,k.y);c.lineTo(below.x+s*W*.52,below.y);c.lineWidth=T.pstripe*.8;c.lineCap='butt';c.strokeStyle=pl.q;c.stroke()});
 const ww=G.wW/2,hw=G.shW/2*T.pads,wy=G.wY,sy=G.shY,my=(wy+sy)/2;
 const seatF=()=>smooth(c,[[-ww-.1,wy-.3],[ww+.1,wy-.3],[G.hip[1].x+1.5,G.hip[1].y+.7],[0,G.hip[0].y+1.3],[G.hip[0].x-1.5,G.hip[0].y+.7]]);seatF();fill(c,pl.P,1);wear(c,pl.lp,seatF,[0,G.hip[0].y+1.3],[0,-1],pl.P,pl.q,2.2,2.6,null,0,pl.p2);
 const armF=i=>{const s=i?1:-1,sp={x:s*(hw-1.0),y:sy+.75},e=G.elb[i],w=G.hand[i],A=T.arm;limb(c,e,w,A*1.2,A*.95,pl.skin,1);limb(c,F(e,w,.95),F(e,w,1.12),T.hand,T.hand,pl.g,1);const st=pl.sl===pl.J?pl.lj:'',q=F(sp,e,.86);limb(c,sp,q,A*1.95,A*1.4,pl.sl,1);wearLimb(c,st,sp,q,A*1.95,A*1.4,pl.J,pl.t,null,pl.j2);limbP(c,sp,q,A*1.95,A*1.4);light(c,[sp.x,sp.y-1.4],[e.x,e.y+.8],LK(st));bands(c,pl.as,'a',sp,e,.74,1.02,A*1.95,A*1.4,pl.tb)};
 const body=()=>smooth(c,[[-ww-.1,wy+.45],[ww+.1,wy+.45],[ww+.3,my+.3],[hw-.5,sy+1.3],[hw-.35,sy+.2],[1.6,sy-.55],[-1.6,sy-.55],[-hw+.35,sy+.2],[-hw+.5,sy+1.3],[-ww-.3,my+.3]]);
 armF(0);armF(1);
 if(G.neck)limb(c,{x:0,y:sy+.2},{x:0,y:G.head.y+1.4},1.9,1.8,dk(pl.skin,.3),1);
 body();fill(c,pl.J,1);wear(c,pl.lj,body,[0,wy+.5],[0,-1],pl.J,pl.t,wy-sy+1.1,hw,null,0,pl.j2);c.save();body();c.clip();body();light(c,[0,sy-.6],[0,wy+.6],1.1*LK(pl.lj));c.beginPath();c.moveTo(-4,wy+.12);c.lineTo(4,wy+.12);c.lineWidth=T.belt;c.strokeStyle=pl.t;c.stroke();c.restore();
 if(G.neck){if(back)poly(c,[[-1.2,sy-.45],[1.2,sy-.45],[1.0,sy+.1],[-1.0,sy+.1]]);else poly(c,[[-1.15,sy-.45],[1.15,sy-.45],[0,sy+.75]]);c.fillStyle=pl.t;c.fill()}
 const top=sy+(G.kind==='p3'?1.35:G.kind==='ready'?.95:1.05),bot=wy-.35,hh=Math.min(2.3,bot-top);if(hh>.5){const bw=T.num*1.35;if(PLN(pl.lj)){c.fillStyle=plate(pl);c.fillRect(-bw*1.35-.35,top-.3,bw*2.7+.7,hh+.6)}c.fillStyle=pl.n;c.fillRect(-bw*1.35,top,bw,hh);c.fillRect(bw*.35,top,bw,hh)}
 frontHead(c,G,pl,false);
 if(G.kind==='p3'||G.kind==='ready'||G.kind==='run')[0,1].forEach(i=>{const w=G.hand[i],e=G.elb[i];if(Math.abs(w.x)<3.2){limb(c,e,w,T.arm*1.2,T.arm*.95,pl.skin,1);limb(c,F(e,w,.95),F(e,w,1.12),T.hand,T.hand,pl.g,1);bands(c,pl.as,'a',{x:(i?1:-1)*(hw-1),y:sy+.75},e,.74,1.02,T.arm*1.95,T.arm*1.4,pl.tb)}});
 c.restore()}
function frontHead(c,G,pl,back){
 c.save();c.translate(G.head.x,G.head.y);const k=T.head*.93;c.scale(k,k);
 const D=()=>{c.beginPath();c.moveTo(-2.65,.2);c.bezierCurveTo(-2.75,-1.9,-1.5,-2.95,0,-2.95);c.bezierCurveTo(1.5,-2.95,2.75,-1.9,2.65,.2);c.bezierCurveTo(2.6,1.3,2.2,2.3,1.5,2.5);c.lineTo(-1.5,2.5);c.bezierCurveTo(-2.2,2.3,-2.6,1.3,-2.65,.2);c.closePath()};
 D();fill(c,pl.H,1);wear(c,pl.lh,D,[0,2.5],[0,-1],pl.H,pl.hs,5.5,2.7,null,0,pl.h2);D();light(c,[0,-3],[0,2.6],1.15*LK(pl.lh));
 if(T.gloss&&pl.lh!=='matte'){c.beginPath();c.ellipse(-1.15,-1.75,.75,.42,-.6,0,7);c.fillStyle='rgba(255,255,255,'+T.gloss+')';c.fill()}
 if(!pl.ns){const w=pl.h3?.95:.42,crown=w=>{poly(c,[[-w,-2.92],[w,-2.92],[w*(.34/.42),back?2.4:-.75],[-w*(.34/.42),back?2.4:-.75]]);c.fill()};c.fillStyle=pl.he?pl.h3:pl.hs;crown(w);if(pl.h3){c.fillStyle=pl.he?pl.hs:pl.h3;crown(.34)}}
 c.fillStyle=pl.lg;[-1,1].forEach(s=>{poly(c,back?[[s*2.6,.3],[s*1.3,-.5],[s*2.5,-.9]]:[[s*2.6,.35],[s*1.75,-.2],[s*2.45,-1.0]]);c.fill()});
 if(!back){c.beginPath();c.moveTo(-1.75,-.55);c.quadraticCurveTo(0,-.95,1.75,-.55);c.bezierCurveTo(1.85,1.0,1.3,2.35,0,2.4);c.bezierCurveTo(-1.3,2.35,-1.85,1.0,-1.75,-.55);c.closePath();fill(c,dk(pl.skin,.12));
  c.beginPath();c.moveTo(-1.75,-.55);c.quadraticCurveTo(0,-.95,1.75,-.55);c.lineTo(1.7,.05);c.lineTo(-1.7,.05);c.closePath();c.fillStyle='rgba(10,8,14,.5)';c.fill();
  if(T.eye){c.fillStyle='#14141a';[-.62,.62].forEach(q=>{c.beginPath();c.ellipse(q,.38,.24,.3,0,0,7);c.fill()})}
  const m=()=>{c.beginPath();c.moveTo(-1.8,.0);c.bezierCurveTo(-1.95,1.6,-1.2,2.55,0,2.6);c.bezierCurveTo(1.2,2.55,1.95,1.6,1.8,0);c.moveTo(-1.75,1.1);c.lineTo(1.75,1.1);c.moveTo(0,1.1);c.lineTo(0,2.5)};c.lineCap='round';m();c.lineWidth=T.mask+.34;c.strokeStyle=dk(pl.m,.72);c.stroke();m();c.lineWidth=T.mask*.9;c.strokeStyle=pl.m;c.stroke()}
 if(back){c.beginPath();c.moveTo(-1.75,2.2);c.quadraticCurveTo(0,2.75,1.75,2.2);c.lineWidth=.55;c.lineCap='round';c.strokeStyle=dk(pl.H,.45);c.stroke()}c.restore()}
/* the man seen from behind: his own poses. Hands and forearms are on the far side of him, the seat and calves are nearest, a lifted foot shows its sole, and a crouch puts the head beyond the shoulders */
function backSolve(kind,ph){const G=fgFrontSolve(kind,ph),P=(x,y)=>({x,y});
 if(kind==='ready')Object.assign(G,{knee:[P(-2.6,-3.6),P(2.6,-3.6)],hip:[P(-1.45,-6.3),P(1.45,-6.3)],wY:-6.9,wW:4.1,shY:-10.0,head:P(0,-11.5),seat:1.25,elb:[P(-3.9,-7.4),P(3.9,-7.4)],hand:[P(-2.7,-5.6),P(2.7,-5.6)]});
 else if(kind==='p3')Object.assign(G,{ank:[P(-2.5,-.9),P(2.5,-.9)],knee:[P(-2.8,-3.5),P(2.8,-3.5)],hip:[P(-1.55,-6.0),P(1.55,-6.0)],wY:-6.9,wW:4.3,shY:-8.7,shW:6.7,head:P(0,-9.1),seat:1.5,elb:[P(-1.5,-4.2),P(3.6,-6.2)],hand:[P(-.35,-1.3),P(2.6,-5.0)]});
 else if(kind==='run'){[0,1].forEach(i=>{const l=G.lift[i],s=i?1:-1,b=G.hip[i].y;if(l>.05){G.knee[i]=P(s*1.4,b+3.6-.3*l);G.ank[i]=P(s*1.25,b+7.1-3.9*l)}});G.seat=1.05}
 else G.seat=1;
 return G}
function backDraw(c,G,pl){c.save();const W=T.leg,A=T.arm,ww=G.wW/2,hw=G.shW/2*T.pads,wy=G.wY,sy=G.shY,my=(wy+sy)/2,low=G.kind==='ready'||G.kind==='p3';
 const SP=i=>({x:(i?1:-1)*(hw-1.0),y:sy+.85});
 [0,1].forEach(i=>{const e=G.elb[i],w=G.hand[i];limb(c,e,w,A*1.2,A*.95,dk(pl.skin,.12),1);limb(c,F(e,w,.95),F(e,w,1.12),T.hand,T.hand,dk(pl.g,.1),1)});
 if(low)frontHead(c,G,pl,true);
 const leg=i=>{const an=G.ank[i],k=G.knee[i],h=G.hip[i],s=i?1:-1,up=G.lift?G.lift[i]:0,below=F(k,an,.16);
  limbP(c,h,k,W*1.8,W*1.42);fill(c,pl.P,1);wearLimb(c,pl.lp,h,k,W*1.8,W*1.42,pl.P,pl.q,null,pl.p2);limbP(c,h,k,W*1.8,W*1.42);light(c,[h.x,h.y-1],[k.x,k.y+1.4],.8*LK(pl.lp));
  limb(c,F(k,an,.1),an,W*1.46,W*.98,pl.S,1);if(up<.5)bands(c,pl.ss,'s',k,an,.5,.62,W*1.6,W*1.24,pl.c);
  limb(c,k,below,W*1.42,W*1.38,pl.P);
  c.beginPath();c.moveTo(h.x+s*W*.72,h.y+.4);c.lineTo(k.x+s*W*.58,k.y);c.lineTo(below.x+s*W*.54,below.y);c.lineWidth=T.pstripe*.8;c.lineCap='butt';c.strokeStyle=pl.q;c.stroke();
  const sole=lum(pl.b)>.5?dk(pl.b,.45):'#7d8492';
  if(up>.35){const r=.7+.75*up;c.beginPath();c.ellipse(an.x,an.y+.25,1.0,r,0,0,7);fill(c,pl.b,1);c.beginPath();c.ellipse(an.x,an.y+.25,.62,r*.68,0,0,7);c.fillStyle=sole;c.fill()}
  else{smooth(c,[[an.x-.85,an.y-.75],[an.x+.85,an.y-.75],[an.x+1.0,an.y+.3],[an.x+.85,an.y+.76],[an.x-.85,an.y+.76],[an.x-1.0,an.y+.3]]);fill(c,pl.b,1);c.fillStyle=sole;c.fillRect(an.x-.72,an.y+.5,1.44,.24)}};
 (G.lift&&G.lift[0]>G.lift[1]?[1,0]:[0,1]).forEach(leg);
 const q=G.seat,hy=G.hip[0].y,sw=ww+.15+.35*(q-1);
 const seatB=()=>smooth(c,[[-ww,wy-.35],[ww,wy-.35],[sw+.35,hy+.1],[sw-.1,hy+1.35*q],[.75,hy+1.45*q],[0,hy+1.0*q],[-.75,hy+1.45*q],[-sw+.1,hy+1.35*q],[-sw-.35,hy+.1]]);seatB();fill(c,pl.P,1);wear(c,pl.lp,seatB,[0,hy+1.5*q],[0,-1],pl.P,pl.q,hy+1.5*q-wy+.5,sw+.4,null,0,pl.p2);seatB();light(c,[0,wy-.4],[0,hy+1.7*q],.9*LK(pl.lp));
 c.beginPath();c.moveTo(0,wy+.5);c.lineTo(0,hy+.95*q);c.lineWidth=.28;c.lineCap='round';c.strokeStyle=dk(pl.P,.38);c.stroke();
 if(!low&&G.neck)limb(c,{x:0,y:sy+.2},{x:0,y:G.head.y+1.4},1.9,1.8,dk(pl.skin,.3),1);
 const body=()=>smooth(c,[[-ww-.1,wy+.45],[ww+.1,wy+.45],[ww+.35,my+.3],[hw-.45,sy+1.3],[hw-.3,sy+.2],[1.7,sy-.6],[-1.7,sy-.6],[-hw+.3,sy+.2],[-hw+.45,sy+1.3],[-ww-.35,my+.3]]);
 body();fill(c,pl.J,1);wear(c,pl.lj,body,[0,wy+.5],[0,-1],pl.J,pl.t,wy-sy+1.1,hw,null,0,pl.j2);c.save();body();c.clip();body();light(c,[0,sy-.6],[0,wy+.6],1.1*LK(pl.lj));c.beginPath();c.moveTo(-4,wy+.12);c.lineTo(4,wy+.12);c.lineWidth=T.belt;c.strokeStyle=pl.t;c.stroke();c.restore();
 /* sleeves: an arm reaching under him (the 3-point hand) keeps only its shoulder cap in sight */
 [0,1].forEach(i=>{const s=SP(i),e=Math.abs(G.elb[i].x)<3?{x:s.x*1.12,y:s.y+1.7}:G.elb[i],in_=e!==G.elb[i];const st=pl.sl===pl.J?pl.lj:'',q=F(s,e,.86),w=A*(in_?1.6:1.4);limb(c,s,q,A*1.95,w,pl.sl,1);wearLimb(c,st,s,q,A*1.95,w,pl.J,pl.t,null,pl.j2);limbP(c,s,q,A*1.95,w);light(c,[s.x,s.y-1.4],[e.x,e.y+.8],LK(st));if(!in_)bands(c,pl.as,'a',s,e,.74,1.02,A*1.95,A*1.4,pl.tb)});
 poly(c,[[-1.2,sy-.45],[1.2,sy-.45],[1.0,sy+.1],[-1.0,sy+.1]]);c.fillStyle=pl.t;c.fill();
 const top=sy+(low?.45:.75),hh=Math.min(2.5,wy-.35-top);if(hh>.5){const bw=T.num*1.5;if(PLN(pl.lj)){c.fillStyle=plate(pl);c.fillRect(-bw*1.35-.35,top-.3,bw*2.7+.7,hh+.6)}c.fillStyle=pl.n;c.fillRect(-bw*1.35,top,bw,hh);c.fillRect(bw*.35,top,bw,hh)}
 if(!low)frontHead(c,G,pl,true);
 c.restore()}
/* ---- one bitmap: the figure, a dark ink line round the whole man, and the COLOR HELP ring ---- */
const CV=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* LIGHTER (version 6, board #632): no black outline. Dark cloth is lifted (white is left alone), the shade is half as deep. A DARK uniform gets a light edge from above, a LIGHT one a thin soft ink line instead, with a smooth step between (MIXT) */
const lift=h=>{const n=parseInt(hx6(h).slice(1),16),l=lum(h),g=1+.39*Math.max(0,1-l*1.25),a=8.8*Math.max(0,1-l*1.5);return'#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*g+a))).toString(16).padStart(2,'0')).join('')};
const LIFT=['H','hs','lg','J','t','tb','sl','P','q','S','c','g','b','h2','j2','p2','h3'];
let MIXT=0,GRN=0;
/* GREEN: how much a uniform looks like the grass (0..1), by hue and by how strong the color is: from yellow-green to teal. Such a man gets a pale line all round */
const EDGE={col:'#fffbe0',a:1,w:.3};
const grass=h=>{const n=parseInt(hx6(h).slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<26)return 0;let u=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;u*=60;if(u<0)u+=360;const a=u<48?0:u<62?(u-48)/14:u<=184?1:u<194?(194-u)/10:0;return a*Math.min(1,(d/mx-.12)/.22)};
function dressUp(u,skin){const p=fgPal(u,skin),l=.45*lum(p.J)+.3*lum(p.P)+.25*lum(p.H),t=Math.max(0,Math.min(1,(l-.5)/.14));MIXT=t*t*(3-2*t);GRN=Math.max(0,Math.min(1,(.55*grass(p.J)+.2*grass(p.P)+.25*grass(p.H)-.3)/.2));for(const q of LIFT)if(p[q])p[q]=lift(p[q]);return p}
function rim(x,s,w,h,k,fx,a){const d=Math.max(.8,k*.34),t=CV(w,h),q=t.getContext('2d');q.drawImage(s,0,0);q.globalCompositeOperation='destination-out';q.drawImage(s,-fx*d*.45,d);q.globalCompositeOperation='source-in';q.fillStyle='#ffffff';q.fillRect(0,0,w,h);x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.drawImage(t,0,0);x.globalAlpha=1}
function bitmap(w,h,k,fx,ax,ay,paint){
 const out=CV(w,h),o=out.getContext('2d');if(!o)return out;
 const s=CV(w,h),x=s.getContext('2d');x.setTransform(fx*k,0,0,k,ax,ay);paint(x);
 if(GRN>.01){const e=Math.max(1,k*EDGE.w);if(EDGE.dark){o.globalAlpha=GRN*.8;halo(o,s,w,h,e+Math.max(.6,k*.16),T.ink)}o.globalAlpha=GRN*EDGE.a;halo(o,s,w,h,e,EDGE.col);o.globalAlpha=1}else if(MIXT>.01){o.globalAlpha=.55*MIXT;halo(o,s,w,h,Math.max(.5,k*.2),T.ink);o.globalAlpha=1}
 if(MIXT<.99)rim(x,s,w,h,k,fx,.6*(1-MIXT));o.drawImage(s,0,0);return out}
function halo(o,s,w,h,r,col){const t=CV(w,h),x=t.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h);for(let i=0;i<12;i++)o.drawImage(t,Math.cos(i*PI/6)*r,Math.sin(i*PI/6)*r)}
function ringAt(c,S){c.save();c.translate(S.tx+S.head.x,S.ty+S.head.y);c.rotate(S.tilt);c.scale(T.head,T.head);c.beginPath();c.ellipse(-.1,-.1,3.75,3.55,0,0,7);c.lineWidth=.8;c.strokeStyle='#ffffff';c.stroke();c.restore()}
function figMake(u,skin,pose,ph,face,R,sc,mk){const k=R*(sc||SCALE),w=Math.ceil(FG_W*k),h=Math.ceil(FG_H*k),ax=face<0?w-FG_AX*k:FG_AX*k,ay=FG_AY*k,pl=dressUp(u,skin),S=fgSolve(pose,ph);small(k);pl.fx=face;
 const c=bitmap(w,h,k,face<0?-1:1,ax,ay,x=>fgDraw(x,S,pl));
 if(mk){const x=c.getContext('2d');x.setTransform(face<0?-k:k,0,0,k,ax,ay);ringAt(x,S)}
 return{c,ax,ay}}
function figFMake(u,skin,pose,ph,back,ppu){const w=Math.ceil(FRB.W*ppu),h=Math.ceil(FRB.H*ppu),pl=dressUp(u,skin),ax=FRB.AX*ppu,ay=FRB.AY*ppu;small(ppu);return{c:bitmap(w,h,ppu,1,ax,ay,x=>{x.translate(0,-Math.max(.35,1.15/ppu));if(ppu<3){const f=1-.06*(3-ppu);x.scale(f,f)}fgFrontDraw(x,fgFrontSolve(pose,ph),pl,null,back)}),ax,ay}}
/* v5.59: the pose leans drawP used (fs = -1 when the field is flipped, dir = the way he goes over); identical numbers */
function lean(kind,t,dir,fs){let ang=0,ox=0;
 if(kind==='fall'){const u=Math.min(1,t/.35),k=u*u*(3-2*u);ang=fs*dir*k*1.52;ox=fs*dir*k*3}
 else if(kind==='dive'){const u=Math.min(1,t/.28),k=u*(2-u);ang=fs*dir*k*1.35;ox=fs*dir*k*5}
 else if(kind==='miss'){const k=Math.sin(Math.PI*Math.min(1,t/.5));ang=fs*dir*k*1.1;ox=fs*dir*k*4}
 else if(kind==='lock'){ang=fs*dir*(.17+.05*Math.sin(t));ox=fs*dir*1.5}
 return{ang,ox}}
const jump=t=>Math.sin(Math.PI*Math.min(1,t/.5))*9;   /* the interceptor's jump (t = s since the pick, up to .55) */
/* one figure with its ground shadow, at device pixels: x,y = his feet in game units on this canvas, R = device px per game unit */
function player(ctx,x,y,R,o){const b=o.b,ang=o.ang||0,ox=o.ox||0,k=R*SCALE,dx=(x+ox)*R,dy=y*R;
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

return{version:7,EDGE,T,STR,LOOKS,ARTS:Object.keys(ART),FULL,SCALE,SK,hx6,shK,FG_W,FG_H,FG_AX,FG_AY,FG_OL,FGSH,FRB,poses:POSES,solve:fgSolve,pal:fgPal,draw:fgDraw,make:figMake,frontSolve:fgFrontSolve,frontDraw:fgFrontDraw,frontMake:figFMake,lean,jump,player,ball}
})();
if(typeof window!=='undefined')window.PPSPR=PPSPR;
