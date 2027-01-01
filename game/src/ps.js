
/* ---------- sprites: layered and uniform-driven ----------
   Every player is built from parts (helmet, jersey, pants, socks, shoes, gloves, number)
   using a uniform object. S.uni is yours, G.opp.uni is the opponent's.
   To customize later, change a field and call resetSprites().
   uniform = { helmet:{shell,stripe,mask,logo}, jersey:{main,trim,number},
               pants:{main,stripe}, socks:{main,stripe}, shoes, gloves, outline } */
/* v2.02: shared colors (the old defense card art is gone since v3.07; dc.js cardSvg has its own DCC colors); the card colors do not follow the team colors */
const PAL={dark:'#0b0f1a',light:'#f4f4f8',red:'#ff6b6b',redHi:'#ffa3a3',redLo:'#c23b3b',gold:'#ffe14d',man:'#ffd400',rush:'#c79bff',turf0:'#2a6034',turf1:'#2f6b3a',los:'#8cbcff'};
const SW=12,SH=18;let ANIM_DT=0; /* v1.59: frame time for the run cycle */
const SK=PPSPR.SK;   /* v5.59: the skin tones live in sprites.js */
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
const PXM=1;   /* PIXEL's men against PPSPR.SCALE. v6.38 (#696): 1 again (1.2 in v6.33), as big as GRIDIRON's small players in PIXEL VIEW */
const SPR_SCALE=PPSPR.SCALE,{FG_W,FG_H,FG_AX,FG_AY,shK,FG_OL,FGSH,FRB}=PPSPR,fgSolve=PPSPR.solve,fgPal=PPSPR.pal,fgDraw=PPSPR.draw,figMake=PPSPR.make,fgFrontSolve=PPSPR.frontSolve,fgFrontDraw=PPSPR.frontDraw,figFMake=PPSPR.frontMake;   /* v5.59 (#393): the figure art lives in sprites.js (PPSPR), the one home the SPRITES view shares; these names stay for the game */
const FIG={R:1,dirty:false,n:0,bmp:{},cap:3,down:0}; /* v2.73: cap = the most device pixels per game unit the figure layer may use (3: on a 3x phone screen the full 4 made a 2.8 million pixel layer redrawn every frame, a big part of the lag); down = how many times the game stepped it down because play was slow (see perfTick in p4.js) */
/* v6.23 (#647): NO NEW PICTURES IN THE MIDDLE OF A PLAY. figAhead() makes the usual ones (both teams, their skin tones, standing, ready, the stance, the run's eight steps, both ways) before the snap, a few ms a frame.
   In a play figBmp makes at most FIG_NEW a frame (figTick, p4-loop.js); until his own is ready a man shows the nearest one that is: the step before or after, else ready or standing */
const FIG_NEW=2,FIG_MS=3;
const figKey=(e,pose,ph,face)=>e.side+(e.tone%3)+'|'+pose+'|'+ph+'|'+face+'|'+FIG.R+(e.side==='me'&&cbHelp()?'|m':'');
function figNear(e,pose,ph,face){if(pose==='run')for(const d of[1,7,2,6,3,5,4]){const b=FIG.bmp[figKey(e,'run',(ph*8+d)%8/8,face)];if(b)return b}for(const f of[face,-face])for(const q of['ready','stand','p3']){const b=FIG.bmp[figKey(e,q,0,f)];if(b)return b}return null}
function figBmp(e,pose,ph,face){
 const key=figKey(e,pose,ph,face);let b=FIG.bmp[key];if(b)return b;
 if(FIG.live&&FIG.left<=0&&(b=figNear(e,pose,ph,face)))return b;
 FIG.left--;FIG.n++;return FIG.bmp[key]=figMake(uniOf(e.side),SK[e.tone%3][0],pose,ph,face,FIG.R*PXM,undefined,e.side==='me'&&cbHelp()?1:0)}
/* every frame; the smaller pictures of a slow phone (perfTick) wait for the whistle: in a play all of them would be made at once */
function figTick(){FIG.live=!!G&&G.mode==='live';FIG.left=FIG_NEW;if(FIG.due&&!FIG.live){FIG.due=0;try{fit()}catch(e){quiet('ps:figTick',e)}}}
function figAhead(){if(!FX||!G||!(G.mode==='presnap'||G.mode==='banner')||n3Game())return;const t=performance.now(),men=[...(G.ol||[]),G.qb,...(G.recs||[]),...(G.defs||[])].filter(Boolean),seen={},L=[];for(const e of men){const k=e.side+e.tone%3;if(!seen[k]){seen[k]=1;L.push(e)}}
 if(!L.length||FIG.ready===FIG.bmp&&FIG.rk===Object.keys(seen).join()+FIG.R+cbHelp())return;
 const want=(e,pose,ph,face)=>{if(FIG.bmp[figKey(e,pose,ph,face)])return false;figBmp(e,pose,ph,face);return performance.now()-t>FIG_MS};
 for(const face of[1,-1])for(let k=0;k<8;k++)for(const e of L)if(want(e,'run',k/8,(e.side==='me')!==FLIP?face:-face))return;
 for(const e of L)for(const face of[1,-1])for(const q of['ready','stand','p3'])if(want(e,q,0,face))return;
 if(G.qb&&PXL.on.legs)for(let k=0;k<8;k++)if(want(G.qb,'drop'+k,0,FLIP?-1:1))return;   /* PXL: the QB's drop */
 for(const[e,q]of PXL.ahead())for(const face of[1,-1])if(want(e,q,0,face))return;
 for(const e of L)while(PXL.aheadR(e))if(performance.now()-t>FIG_MS)return;
 FIG.ready=FIG.bmp;FIG.rk=Object.keys(seen).join()+FIG.R+cbHelp()}
function cbHelp(){try{return v24On('cb')}catch(e){return false}}
/* v2.30: the preview bitmaps. Cached by the drawn colours (the whole palette fgPal makes, so a change in any drawn swatch is a new key) + skin + pose + face + R; cleared by resetSprites and bounded, so redraws never grow it. */
const FIGPV={m:{},n:0};
function figPv(u,tone,pose,face,R){
 const sk=SK[tone%3][0],key=Object.values(fgPal(u,sk)).join(',')+'|'+pose+'|'+face+'|'+R;let b=FIGPV.m[key];if(b)return b;
 if(FIGPV.n>=96){FIGPV.m={};FIGPV.n=0}FIGPV.n++;return FIGPV.m[key]=figMake(u,sk,pose,0,face,R)}

/* ---------- v2.39: the FRONT view (and its BACK view) of the same natural body, for the places that show players facing or turned away from the viewer (the kick screen). Drawn from the same parts and colors (fgPal) as the side figure; it is not the side figure turned around.
   Units: 1 = the side figure's game unit; the origin is the ground between the feet, y grows downward (the mock-up's frontSolve/drawFront). Poses: stand, ready, p3, run (8 frames, ph = 0..1). Cached per palette, skin, pose, frame, view and pixels-per-unit; resetSprites() clears it. ---------- */
const FIGX={m:{},n:0};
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
const hx6=PPSPR.hx6;   /* v5.59: sprites.js */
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
   return MTE.deck(t,{helmet:g('helmet',best),jersey:g('jersey',best),pants:g('pants',best),socks:g('socks',best),gloves:w.gloves,shoes:w.shoes,outline:u.outline},k=>Math.min(best,w[k].length-1))}}catch(e){quiet('ps:oppAlt',e)}
 return awayUni(u,col)}
/* the guard: when the two jerseys are too close (delta E under 25), use the alternate; if both fail keep the farther one. Pure; the user's uniform is never an input to change. */
function uniFix(me,op,alt,on){
 const m0=jClose(me.jersey.main,op.jersey.main);
 if(!on||m0>=25||!alt)return{u:op,sw:false,dE:m0};
 const m1=jClose(me.jersey.main,alt.jersey.main);
 return m1>=25||m1>m0?{u:alt,sw:true,dE:m1}:{u:op,sw:false,dE:m0}}
/* TEAM COLOR AUTO-FIX, a per-device preference: localStorage 'pixelPigskin.autofix' = {v:1,on:0|1}; default ON; missing or unreadable = ON; blocked storage keeps it in memory; never saved anywhere else */
let RUNU=null;
/* v2.46: when the pair is STILL under delta E 25 after the second uniform, the opponent wears its WHITE look if that is further from your jersey (yours never changes). A style named WHITE in its wardrobe is used as it is; otherwise white with its color as the trim, made in memory like the second uniform. */
function whiteLook(o,u,col){try{const t=S.lg&&o&&o.id!=null?S.lg.teams[o.id]:null,w=t&&t.wd;
  if(w&&w.jersey){const i=w.jersey.findIndex((x,k)=>k>1&&x&&x.a&&x.n==='WHITE');if(i>=0){const g=(k)=>w[k][Math.min(i,w[k].length-1)];return MTE.deck(t,{helmet:g('helmet'),jersey:g('jersey'),pants:g('pants'),socks:g('socks'),gloves:w.gloves,shoes:w.shoes,outline:u.outline},k=>Math.min(i,w[k].length-1))}}
  const c=col&&col.c&&col.d?col:{c:u.jersey.main,d:u.jersey.main},m=czMk('#ffffff',c.c,'WHITE');return{helmet:m.helmet,jersey:m.jersey,pants:m.pants,socks:m.socks,gloves:u.gloves,shoes:u.shoes,outline:u.outline}}catch(e){return null}}
/* v5.90 (#569 1): two more looks at the pair, on both engines. The guard above asks for 25, enough side by side but not for small men on a phone (two purples, two blues): under 42 in normal vision the
   opponent takes its second or its WHITE uniform if that one is clearly further away. Then the rest of the body: when BOTH teams wear pale pants (or pale helmets), the opponent wears his jersey color there. */
const NEAR=42,pale=h=>{const[L,a,b]=lab76(h);return L>74&&Math.hypot(a,b)<46};
function uniFar(me,fx,c){const j=me.jersey.main,n0=dE76(j,fx.u.jersey.main);if(n0>=NEAR)return fx;let best=null,bn=NEAR;
 for(const u of c){if(!u)continue;const n=dE76(j,u.jersey.main),d=jClose(j,u.jersey.main);if(n>=bn&&(d>=25||d>=fx.dE)){bn=n;best={u,sw:true,dE:d}}}return best||fx}
function uniBody(me,u){const j=u.jersey.main;if(pale(j))return u;const o=Object.assign({},u);
 if(pale(me.pants.main)&&pale(u.pants.main))o.pants=Object.assign({},u.pants,{main:j,stripe:u.pants.main});
 if(pale(me.helmet.shell)&&pale(u.helmet.shell))o.helmet=Object.assign({},u.helmet,{shell:j,stripe:u.helmet.shell,logo:u.helmet.shell});
 return o}
/* what the opponent wears against me: his own look, or the second or WHITE one when the two are too close. v6.26 (#656): the pages before a game ask too, so they show what he wears; a uniform the player picked for him (pk) is worn as it is */
function uniOpp(me,o0,opp,oc,on){const alt=oppAlt(opp,o0,oc,me);let fx=uniFix(me,o0,alt,on);   /* v3.58: online the room decides (olGuestAlt) */
 if(!on)return fx;const w=whiteLook(opp,o0,oc);if(fx.dE<25&&w){const d=jClose(me.jersey.main,w.jersey.main);if(d>fx.dE+1e-9)fx={u:w,sw:true,dE:d}}
 fx=uniFar(me,fx,[o0,alt,w]);fx.u=uniBody(me,fx.u);return fx}
function unisSet(){
 try{const me=S.uni,o0=G.opp.uni||defaultUni(G.oc,true),fx=uniOpp(me,o0,G.opp,G.oc,!G.online&&!G.opp.pk);
  const ol=outlineRule(me,fx.u,true);
  RUNU={g:G,me:Object.assign({},me,{outline:ol.a}),opp:Object.assign({},fx.u,{outline:ol.b}),sw:fx.sw,dE:fx.dE}}catch(e){RUNU=null}
 resetSprites()}
function uniOf(side){
 if(RUNU&&(RUNU.g===(G.lvr||G)||RUNU.g&&G.opp&&G.opp===RUNU.g.opp)&&!(typeof DS!=='undefined'&&DS.on))return side==='me'?RUNU.me:RUNU.opp;
 return side==='me'?S.uni:G.opp.uni}
