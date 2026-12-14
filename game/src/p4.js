
/* ---------- drawing ---------- */
const sx=x=>FLIP?W-(x-cam.x)*PPY:(x-cam.x)*PPY,sy=y=>FT+y*UNIT;
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}; /* v2.49: reduced motion: no slides, no confetti */
function txt(s,x,y,size,col,al){cx.font=size+'px "Press Start 2P",monospace';cx.textAlign=al||'left';cx.fillStyle='#000';cx.fillText(s,x+1,y+1);cx.fillStyle=col||'#fff';cx.fillText(s,x,y)}
/* v2.46: readable game text. cssK() = CSS px per drawing row (the canvas is scaled up to the screen; rotated 90 degrees the rows run across); the kick screen is drawn scaled by k, so its units are k times smaller. rsz() is the font size in drawing units that is at least min CSS px tall; rtx() draws such text on a dark half-opaque strip (the pixel font is exactly 1 em wide). */
function cssK(){try{const r=cv.getBoundingClientRect(),h=ROT?r.width:r.height;return h>0&&cv.height>0?h/cv.height:1}catch(e){return 1}}
function rsz(base,min,k){return Math.max(base,Math.ceil(min/(cssK()*(k||1))))}
function rstrip(s,x,y,z,al){const w=s.length*z,x0=al==='center'?x-w/2:al==='right'?x-w:x;cx.fillStyle='rgba(6,10,20,.58)';cx.fillRect(Math.round(x0-3),Math.round(y-z-1),Math.round(w+6),Math.round(z+5))}
function rtx(s,x,y,base,min,col,al,k){const z=rsz(base,min,k);rstrip(s,x,y,z,al);txt(s,x,y,z,col,al);return z}
/* v2.46: kick drag: full power = 90 CSS px of pull (and 64 CSS px sideways) from wherever the finger went down, on every screen. kickFull() = that pull in kick units; KN() turns a pull in kick units into the old scale (140 = full) that kickFire() and the aim math still use. */
function kickFull(){const k=cv.height/310;return 90/(cssK()*k)}
function KN(){return 140/kickFull()}
/* v1.72: a more detailed field: grass texture, big painted numbers with goal arrows, bold hash marks and sideline ticks, striped end zones, midfield logo and pylons */
let grassPat=null;
function grassTile(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');let s=2463534242;
 const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<300;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.11)':'rgba(255,255,255,.07)';g.fillRect(r()*63|0,r()*63|0,r()<.3?2:1,1)}
 for(let i=0;i<46;i++){g.fillStyle=r()<.6?'rgba(0,0,0,.13)':'rgba(255,255,255,.08)';g.fillRect(r()*63|0,r()*62|0,1,2)}
 return cx.createPattern(c,'repeat')}
function fieldNum(n,a0,y,top,toGoal){
 /* v2.10: painted yard number like a real field: the two digits straddle the yard line (one on each side of it), a small arrow beyond the digits points toward the nearest goal line (toGoal 0 = the 50: an arrow on both sides); the top row is upside down */
 cx.font='16px "Press Start 2P",monospace';
 const t=''+n,dl=top?-toGoal:toGoal;
 const ar=(e,d)=>{cx.beginPath();cx.moveTo(e,-13);cx.lineTo(e,-3);cx.lineTo(e+8*d,-8);cx.closePath();cx.fill()};
 cx.save();cx.translate(Math.round(a0),Math.round(y));if(top)cx.rotate(Math.PI);
 cx.fillStyle='rgba(255,255,255,'+FLA.num+')';
 cx.textAlign='right';cx.fillText(t[0],-3,0);cx.textAlign='left';cx.fillText(t[1],3,0);
 const e=3+cx.measureText(t[1]).width+4;
 if(dl>=0)ar(e,1);if(dl<=0)ar(-e,-1);
 cx.restore()}
/* ---------- v2.17: FIELD LOOK (CLEAN / WORN), end zone patterns, midfield decoration, wet turf, Y goalposts (v2.90: MIDFIELD, END ZONE and WEATHER rows, light rain) ----------
   The turf (mow stripes, end zone colors and their faint diagonal stripes, the grass texture, the wear and the panther head) is drawn ONCE into an offscreen picture of the whole field (120 yards x the 258 field rows, always 1440 x 258: it does not depend on the screen size, so a resize needs no rebuild) and the visible part is copied each frame. The picture is rebuilt only when the look, the drive direction (FLIP) or an end zone color changes. Lines, numbers, hash marks, the line of scrimmage, pylons and posts are still drawn each frame on top. The wear (flWear, from the owner's park mock-up) runs per 2x2 block at build time only. The look is a device preference (hp.js: flGet, key pixelPigskin.fieldlook), never saved. v2.90: the picture also holds the end zone pattern (STRIPES SOLID SLASHES CHEVRONS CHECKER DIAMONDS), the midfield decoration (PANTHER MONOGRAM SHIELD; STAR is the old ring and star, still drawn per frame over the lines) and, when it rains, the wet turf (darker, bluer, less saturated, with a few soft sheen patches); a variant is cached per choice and rebuilt only when a choice or a team color changes. The rain streaks are the only per-frame part (rainDraw, on #c under the players). */
const FLK=[{wear:0,num:.82,l5:.64,l10:.7},{wear:1,num:.656,l5:1,l10:1}]; /* num = the yard number alpha: .82 on CLEAN; on the worn looks 80% of that (owner's decision Nov 20, ui-rules section 5). l5 / l10 = the 5-yard and 10-yard line alpha: unchanged on CLEAN, solid white on the worn looks (the strongest a line can be; it still measures a little under 3:1 on the heaviest wear, see ui-rules section 5) */
let FLA=FLK[0];
const FLPW=120*PPY,FLPH=FB-FT,FLFW=53.3; /* picture size; the field is 53.3 yards across */
const FLC={m:{},ord:[],builds:0,wearCalls:0,ms:0};
const FL_LOGO='0000001ff000000000 000000fffefffe0000 000007fffffffc0000 00003ffffff9fc0000 0000ffffff80700000 0003ffffff01e00000 0007fbffff839e0000 0007f3ffffe07fc000 003fc7fffffffff000 007ffffffffffffc00 007ffffc00fffffe00 017fff8001ffffff80 07fffc0007ffffffc0 1ffff07f0ff8001fe0 1fffe1fe0fe00003f0 3fff83ff87e00000f8 67ff000fe3f000003c dffe3f83f1f000000e 3fffffe0f9f8000003 7ffffff87cf8000000 7ffffffc3cfc000000 7ffffffe3e7c000000 7fe1ffff1e7c000000 3f907fff0f7c000000 1e601fff8f7c000000 0dc00fff8f7c000000 05800fff8ffc000000 008007ff8ff8000000 004003ff0ff8000000 000001ff0ff0000000 000001fe1fe0000000 00085dfc3f80000000 000ffdf87f00000000 0003f3f1fc00000000 0007bfe3c000000000 0007ff800000000000 0003ff000000000000 0003fe000000000000 0003fe000000000000 0001fc000000000000 0001f0000000000000'; /* the panther head, 72 x 41, one row per word (18 hex digits = 72 bits), already turned to face the way the mock-up shows it */
let FLL=null;
function flLogo(){if(FLL)return FLL;const cv=document.createElement('canvas');cv.width=72;cv.height=41;const g=cv.getContext('2d');g.fillStyle='#00245e';
 FL_LOGO.split(' ').forEach((h,r)=>{const bits=parseInt(h.slice(0,9),16).toString(2).padStart(36,'0')+parseInt(h.slice(9),16).toString(2).padStart(36,'0');for(let q=0;q<72;q++)if(bits[q]==='1')g.fillRect(q,r,1,1)});return FLL=cv}
const flRnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)},flH2=(a,b)=>flRnd(a*374.7+b*91.3);
function flNoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
 const a=flH2(xi,zi),b=flH2(xi+1,zi),c=flH2(xi,zi+1),d=flH2(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
/* wear 0..1 at X (yards 0..120 along the field, the end zones are 0..10 and 110..120) and Z (yards 0..53.3 across): a light band down the middle between the hashes, dirt along both sidelines (heavier at midfield, a little more on the near side), a straight worn band along each goal line, softer wear spreading into the end zones */
function flWear(X,Z){FLC.wearCalls++;
 const u=(Z-FLFW/2)/(FLFW/2);
 const mid=Math.exp(-Math.pow(u/.27,2))*(.35+.75*flNoise(X*.13,3.3));
 const hash=Math.exp(-Math.pow((Math.abs(u)-.28)/.1,2))*.35;
 const gd=Math.min(Math.abs(X-10),Math.abs(X-110)),ez=(X<10||X>110)?1:0;
 const gline=Math.exp(-Math.pow(gd/3.2,2))*(.55+.2*flNoise(X*.02,Z*.5))*Math.exp(-Math.pow(u/1.05,4));
 const gband=Math.exp(-Math.pow((gd-(ez?5:0))/(ez?6:9),2))*Math.exp(-Math.pow(u/.6,2))*(ez?.22:.12);
 const goal=gline*1.15*(ez?.85:1)+gband;
 const mm=Math.exp(-Math.pow((X-60)/15,2)),side=Math.exp(-Math.pow((Math.abs(u)-.9)/.17,2))*(.5+.95*mm)*(u>0?1:.88)*.85;
 const n=flNoise(X*1.1,Z*1.6)*.55+flNoise(X*.45+7,Z*.7+2)*.45;
 return Math.max(0,Math.min(1,mid*.9+hash*.8+goal*.8+side*.9+(n-.5)*.7))}
function flRgb(h){h=String(h||'');let m=/^#([0-9a-f]{6})$/i.exec(h);if(m){const n=parseInt(m[1],16);return[n>>16,(n>>8)&255,n&255]}m=/^#([0-9a-f]{3})$/i.exec(h);if(m){const t=m[1];return[17*parseInt(t[0],16),17*parseInt(t[1],16),17*parseInt(t[2],16)]}return[40,80,160]}
const FL_DIRT=[[185,166,110],[168,152,95]]; /* soft sandy tan, not brown */
const FL_EZS=[.05,0,.08,.08,.07,.08]; /* v2.90: how far the second shade of an end zone pattern sits from the team color (STRIPES .05 toward white is the old look; the others stay inside 5 to 15%) */
const flLum=h=>{const c=flRgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
/* true where the end zone pattern shows its second shade; u = pixels from the end line (the goal line is at u = 120), r = the picture row */
function flEzOn(ez,u,r,cc){
 switch(ez){
  case 0:return Math.floor((cc+r)/(.9*PPY))&1;                                  /* STRIPES: the old look, a band every 0.9 yard */
  case 2:return Math.floor((cc+r)/18)&1;                                        /* SLASHES: bold 45 degree bands, 1.5 yards each */
  case 3:return Math.floor((u+Math.abs(r-(FLPH-1)/2))/18)&1;                   /* CHEVRONS: V shapes whose point faces the goal line */
  case 4:return(Math.floor(u/24)+Math.floor(r/24))&1;                           /* CHECKER: squares of 2 yards */
  case 5:{const a=u%24,b=r%24;return Math.abs(a-12)+Math.abs(b-12)<=8}          /* DIAMONDS */
  default:return false}}                                                         /* SOLID */
/* the team colors of the midfield art are made no lighter than a dark shade (luminance .10, the turf is .14 to .16), so even a white or yellow team never makes the turf under the yard numbers lighter: the numbers and lines keep their contrast floors */
function flCap(h){let q=flRgb(h),n=0;while(n++<12){const v=q.map(t=>{t/=255;return t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4)});if(.2126*v[0]+.7152*v[1]+.0722*v[2]<=.1)break;q=q.map(t=>Math.round(t*.88))}return'rgb('+q.join(',')+')'}
function flMonoCv(nm,c,d,shield){c=flCap(c);d=flCap(d); /* the MONOGRAM / SHIELD art at full strength on a 158 x 90 canvas (the caller draws it at 30%) */
 const cv=document.createElement('canvas');cv.width=158;cv.height=90;const g=cv.getContext('2d');if(!g)return cv;
 const dk=h=>{const q=String(h).match(/\d+/g).map(Number);return'rgb('+q.map(v=>Math.round(v*.45)).join(',')+')'};
 if(shield){
  g.beginPath();g.moveTo(79-34,6);g.lineTo(79,11);g.lineTo(79+34,6);g.lineTo(79+34,50);g.quadraticCurveTo(79+34,72,79,86);g.quadraticCurveTo(79-34,72,79-34,50);g.closePath();
  g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle=d;g.fillRect(79-40,38,80,16);g.restore();
  g.lineWidth=5;g.lineJoin='round';g.strokeStyle=dk(c);g.stroke();return cv}
 const w=String(nm||'').toUpperCase().split(/\s+/).filter(Boolean),t=w.length>1?(w[0][0]+w[1][0]):(w[0]||'P')[0];
 g.textAlign='center';g.textBaseline='middle';g.font=(t.length>1?44:62)+'px "Press Start 2P",monospace';g.lineJoin='round';g.lineWidth=9;g.strokeStyle=dk(c);g.strokeText(t,79,47);g.fillStyle=c;g.fillText(t,79,47);return cv}
function flBuild(look,flip,ezL,ezR,notex,o){
 o=o||{mid:flMidGet(),ez:flEzGet(),wet:false};
 const t0=performance.now(),K=FLK[look],c=document.createElement('canvas');c.width=FLPW;c.height=FLPH;const g=c.getContext('2d');if(!g)return null;
 /* 1: mow stripes every 5 yards and the two end zones in the teams' own colors */
 for(let k=0;k<24;k++){const x0=flip?FLPW-(k+1)*5*PPY:k*5*PPY;g.fillStyle=k<2?ezL:k>=22?ezR:(k&1?'#2e7d32':'#2a7030');g.fillRect(x0,0,5*PPY,FLPH)}
 /* 2: the end zone pattern in the second shade (45 degrees on the screen for the stripes and slashes). STRIPES: a band every 0.9 yard, 5% toward white (the old look). The others: SOLID has none; the second shade is 7 to 8% from the team color (darker on a pale end zone, lighter on a dark one); uia check 11 and flt.js measure the team name and the goal line against both shades */
 let im=g.getImageData(0,0,FLPW,FLPH),d=im.data;const ezW=10*PPY,sh=FL_EZS[o.ez]||0;
 if(sh>0){const nL=flip?o.nR:o.nL,nR=flip?o.nL:o.nR,bL=flip?ezR:ezL,bR=flip?ezL:ezR; /* the left end of the picture holds ezL unless the drive is flipped */
  const tgt=(nm,bg)=>o.ez===0?255:(flLum(bg)>.35?0:255),tL=tgt(nL,bL),tR=tgt(nR,bR); /* a pale end zone gets a darker second shade, a dark one a lighter one, so the pattern always shows */
  for(let r=0;r<FLPH;r++)for(let q=0;q<2*ezW;q++){const left=q<ezW,cc=left?q:FLPW-ezW+(q-ezW),u=left?cc:FLPW-1-cc;if(!flEzOn(o.ez,u,r,cc))continue;const T=left?tL:tR,i=(r*FLPW+cc)*4;d[i]+=(T-d[i])*sh;d[i+1]+=(T-d[i+1])*sh;d[i+2]+=(T-d[i+2])*sh}}
 g.putImageData(im,0,0);
 /* 3: the grass texture (the same tile the game always used, fixed to the field) */
 const tile=notex?null:flGrassCv();if(tile){g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,FLPW,FLPH)}
 /* 4: wear, blended into the turf per 2x2 block (WORN looks only; lighter in the end zones) */
 if(K.wear){im=g.getImageData(0,0,FLPW,FLPH);d=im.data;
  for(let r=0;r<FLPH;r+=2)for(let cc=0;cc<FLPW;cc+=2){
   const X=flip?120-(cc+1)/PPY:(cc+1)/PPY,Z=(r+1)/FLPH*FLFW,inEZ=X<10||X>110;
   const v=flWear(X,Z)+(flH2(cc>>1,r>>1)-.5)*.05,t=Math.max(0,Math.min(1,(v-.36)/.42)),tt=t*t*(3-2*t)*(inEZ?.42:.78);
   if(tt<=.02)continue;const dc=FL_DIRT[flH2(cc*3,r*5)<.5?0:1];
   for(let y=r;y<r+2&&y<FLPH;y++)for(let x=cc;x<cc+2;x++){const i=(y*FLPW+x)*4;d[i]=Math.round(d[i]+(dc[0]-d[i])*tt);d[i+1]=Math.round(d[i+1]+(dc[1]-d[i+1])*tt);d[i+2]=Math.round(d[i+2]+(dc[2]-d[i+2])*tt)}}
  g.putImageData(im,0,0)}
 /* 5 (v2.90, rain): wet turf = the chosen look made darker, a little bluer and less saturated, then a few soft lighter sheen patches between the hashes */
 if(o.wet){im=g.getImageData(0,0,FLPW,FLPH);d=im.data;
  for(let i=0;i<d.length;i+=4){const r=d[i],gg=d[i+1],b=d[i+2],y=.299*r+.587*gg+.114*b;
   d[i]=Math.max(0,(y+(r-y)*.8)*.85-3);d[i+1]=Math.max(0,(y+(gg-y)*.8)*.85);d[i+2]=Math.min(255,(y+(b-y)*.8)*.85+9)}
  g.putImageData(im,0,0);
  for(let k=0;k<9;k++){const px=(14+k*11.5+flH2(k,3)*5)*PPY,py=FLPH*(.42+.2*flH2(k,7)),rx=(3.2+2.4*flH2(k,11))*PPY,ry=rx*.27;
   g.save();g.translate(px,py);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,'rgba(255,255,255,.075)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(-rx,-rx,2*rx,2*rx);g.restore()}}
 try{ambBake(g,o)}catch(e){}   /* v4.22: snow dusting and the night tint (amb.js), baked like the wet turf */
 /* 6: the midfield decoration at about 30% (PANTHER the old art; MONOGRAM and SHIELD from the team colors; STAR stays the per-frame ring and star of drawField) */
 if(o.mid===1){g.imageSmoothingEnabled=false;g.globalAlpha=.3;g.drawImage(flLogo(),Math.round(FLPW/2-79),Math.round(FLPH/2-45),158,90);g.globalAlpha=1}
 else if(o.mid===2||o.mid===4){g.imageSmoothingEnabled=true;g.globalAlpha=.3;g.drawImage(flMonoCv(o.nm,o.c1,o.c2,o.mid===4),Math.round(FLPW/2-79),Math.round(FLPH/2-45));g.globalAlpha=1}
 FLC.builds++;FLC.ms=performance.now()-t0;return c}
let flGrassC=null;
function flGrassCv(){
 if(flGrassC)return flGrassC;
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');let s=2463534242;
 const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<300;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.11)':'rgba(255,255,255,.07)';g.fillRect(r()*63|0,r()*63|0,r()<.3?2:1,1)}
 for(let i=0;i<46;i++){g.fillStyle=r()<.6?'rgba(0,0,0,.13)':'rgba(255,255,255,.08)';g.fillRect(r()*63|0,r()*62|0,1,2)}
 return flGrassC=c}
/* ---------- v2.90: LIGHT RAIN (looks only). WEATHER OFF / RAIN / RANDOM (hp.js, key pixelPigskin.fieldlook, wx). RANDOM rains in about 1 game in 4, rolled ONCE per game the first time the game is drawn and kept for that game; the roll uses its own hash of a time based seed, never the game's number generator, so a game plays exactly the same with rain on or off. Wet turf = a variant of the field picture (flBuild, o.wet). The streaks (about 150 thin slanted white lines, 30%, falling down-left, in screen space) are drawn on the field canvas #c right after the field and BEFORE the players, rings and banners, so they can never hide the ball, the catch ring or the QB / RB boxes; no streaks with reduced motion, on the kick screen, the designer or the menus. The park backdrop copy (#cbg) is tinted darker once with a CSS filter. ---------- */
/* v3.92 stage 3: the rain roll (WXG, wxRoll, wxRain: rain changes the wind and the kicks) is in eng.js */
const RAIN={n:150,x:null,y:null,l:null,v:null,w:0,h:0,t:0,seed:7,draws:0,ms:0};
const rainR=()=>((RAIN.seed=Math.imul(RAIN.seed,1664525)+1013904223>>>0)/4294967296); /* its own little generator: the game's numbers are never touched */
function rainInit(w,h){const r=rainR;
 RAIN.x=new Float32Array(RAIN.n);RAIN.y=new Float32Array(RAIN.n);RAIN.l=new Float32Array(RAIN.n);RAIN.v=new Float32Array(RAIN.n);
 for(let i=0;i<RAIN.n;i++){RAIN.x[i]=r()*(w+60);RAIN.y[i]=r()*h;RAIN.l[i]=7+r()*7;RAIN.v[i]=520+r()*260}
 RAIN.w=w;RAIN.h=h}
function rainDraw(){
 if(!GMD||DS.on||!G||G.mode==='over'||G.mode==='park'||(G.mode==='kickaim'&&G.ka)||(typeof wxLook==='function'?wxLook()!=='rain':!wxRain())||RM())return;
 const t0=performance.now(),y0=FT-HR,h=FB-y0;if(RAIN.w!==W||RAIN.h!==h)rainInit(W,h);
 const dt=Math.min(.05,Math.max(0,(t0-RAIN.t)/1000));RAIN.t=t0;
 cx.save();cx.strokeStyle='rgba(255,255,255,.3)';cx.lineWidth=1;cx.beginPath();
 for(let i=0;i<RAIN.n;i++){let x=RAIN.x[i]-RAIN.v[i]*.34*dt,y=RAIN.y[i]+RAIN.v[i]*dt;const l=RAIN.l[i];
  if(y>h+l||x<-l){y=-l-(i*7%13);x=rainR()*(W+60)}
  RAIN.x[i]=x;RAIN.y[i]=y;const X=Math.round(x),Y=Math.round(y0+y);cx.moveTo(X,Y);cx.lineTo(X-Math.round(l*.34),Y+Math.round(l))}
 cx.stroke();cx.restore();RAIN.draws++;RAIN.ms+=performance.now()-t0}
function wxTint(){if(!GMD||!G)return;let want='';try{want=ambFilter()}catch(e){want=wxRain()?'brightness(.78) saturate(.85)':''}   /* v4.22: rain and night (amb.js) */if(WXG.tint!==want){WXG.tint=want;try{$('cbg').style.filter=want}catch(e){}}}
function flOpts(){let L=null,n=false;try{L=wxLook();n=nightOn()}catch(e){L=wxRain()?'rain':null}return{mid:flMidGet(),ez:flEzGet(),wet:L==='rain',snow:L==='snow',night:n}}   /* v4.22: rain, snow and night as drawn (amb.js) */
function flPic(look,flip,notex,oo){ /* the cached picture for a look and the field choices (also used by the tests; notex = a one-off build without the grass specks, for the contrast checks, never cached; oo = optional {mid,ez,wet} instead of the settings) */
 const lc=G.lv?G.oc:myC(),rc=G.lv?myC():G.oc,ezL=lc.d,ezR=rc.d,o=Object.assign(flOpts(),oo||{});
 o.nL=lc.c;o.nR=rc.c;const mc=myC();o.c1=mc.c;o.c2=mc.d;o.nm=S.name;
 const key=look+'|'+(flip?1:0)+'|'+ezL+'|'+ezR+'|'+o.mid+'|'+o.ez+'|'+(o.wet?1:0)+(o.snow?'s':'')+(o.night?'n':'')+'|'+((o.ez!==0&&o.ez!==1)||o.mid===2||o.mid===4?lc.c+'|'+rc.c:'')+(o.mid===2||o.mid===4?'|'+mc.c+'|'+mc.d+'|'+(S.name||''):'');
 if(notex){const b0=FLC.builds,w0=FLC.wearCalls,ms0=FLC.ms,p=flBuild(look,flip,ezL,ezR,true,o);FLC.builds=b0;FLC.wearCalls=w0;FLC.ms=ms0;return p}
 let p=FLC.m[key];
 if(p===undefined){try{p=flBuild(look,flip,ezL,ezR,false,o)}catch(e){p=null}
  FLC.m[key]=p;FLC.ord.push(key);while(FLC.ord.length>6)delete FLC.m[FLC.ord.shift()]}
 return p}
function flTurf(){
 const p=flPic(flGet(),FLIP);if(!p)return false;
 const off=FLIP?Math.round((110-cam.x)*PPY-W):Math.round((cam.x+10)*PPY),s0=Math.max(0,-off),s1=Math.min(Math.ceil(W),FLPW-off);
 if(s1>s0)cx.drawImage(p,off+s0,0,s1-s0,FLPH,s0,FT,s1-s0,FLPH);
 return true}
/* the Y goalpost at the middle of each end line: a 6-yard crossbar across the field, two uprights rising up and outward, a short stem, whole pixels, a dark outline under the yellow (from the park mock-up at the game's own scale) */
function flLine(x0,y0,x1,y1,th){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
 const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),stx=x0<x1?1:-1,sty=y0<y1?1:-1;let err=dx+dy;
 for(let n=0;n<4000;n++){cx.fillRect(x0,y0,th,th);if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=stx}if(e2<=dx){err+=dx;y0+=sty}}}
function flPosts(){
 const th=Math.max(1,Math.round(PPY/7)),up=Math.max(5,Math.round(6.7*PPY*(UNIT*40/FLFW/PPY))),zu=3.1*40/FLFW; /* 6.7 yards of height at the game's across-the-field scale */
 for(const px of[-10,110]){const xa=Math.round(sx(px));if(xa<-60||xa>W+60)continue;
  const d=(px<0?-1:1)*(FLIP?-1:1),ya=Math.round(sy(20-zu)),yb=Math.round(sy(20+zu)),ym=Math.round(sy(20)),ux=Math.round(up*.5)*d,st=Math.max(2,Math.round(PPY*1.1))*d;
  for(const[col,t]of[['#1d3a22',th+2],['#ffd51f',th]]){cx.fillStyle=col;flLine(xa,ya,xa,yb,t);flLine(xa,ya,xa+ux,ya-up,t);flLine(xa,yb,xa+ux,yb-up,t);flLine(xa,ym,xa+st,ym,t)}}}
function flTurfOld(){
 const cp=Math.floor(cam.x*PPY);
 for(let yd=-10;yd<110;yd+=5){const a0=sx(yd),b0=sx(yd+5),a=Math.min(a0,b0),b=Math.max(a0,b0);if(b<0||a>W)continue;
  const ez=yd<0||yd>=100;
  cx.fillStyle=yd<0?(G.lv?G.oc:myC()).d:yd>=100?(G.lv?myC():G.oc).d:(((yd+10)/5)%2?'#2e7d32':'#2a7030');cx.fillRect(a,FT,b-a+1,FB-FT);
  if(ez){cx.save();cx.beginPath();cx.rect(a,FT,b-a+1,FB-FT);cx.clip();cx.strokeStyle='rgba(255,255,255,.09)';cx.lineWidth=5;cx.beginPath();for(let k=-FB;k<b-a+FB;k+=14){cx.moveTo(a+k,FT);cx.lineTo(a+k+(FB-FT),FB)}cx.stroke();cx.restore()}}
 if(!grassPat)grassPat=grassTile();
 if(grassPat){const m=((cp%64)+64)%64;cx.save();cx.translate(FLIP?m-64:-m,FT);cx.fillStyle=grassPat;cx.fillRect(0,0,W+128,FB-FT);cx.restore()}
}
/* ===== v2.19: THE PARK BEHIND THE FIELD =====
   The rows that are not the field band (the headroom rows above it and the spare strips above and below it on 568x320, 667x375 and the iPad) show the park scenery from the owner's park mock-up at the game's own scale
   (12 px per yard along the field, 4.8375 px per yard across: the same projection the field uses, so a yard here is a yard there). It is drawn ONCE into an offscreen picture the first time a game is on screen (PK.pic), only as tall as the
   screen needs (PK.ra rows above the field top, PK.rb rows below the field bottom, a little more, in steps of 64; a bigger window rebuilds it), and a backdrop canvas (#cbg, same pixel grid as #c, sitting behind it) gets the
   visible slice: two drawImage calls, only when the camera has moved by a pixel or the drive direction flipped. The field canvas #c is transparent in the headroom rows, so the backdrop shows through; the strips are outside #c.
   Mock-up yards: the field is X 0..120 (end zones included, the game's yard -10 is X 0) and Z 0..53.33 (the game's y 0..40). Nothing here is tappable (pointer-events:none) and nothing in it touches saves, scoring or play. */
const PK={vt:0,pic:null,X0:-24,X1:144,ZO:0,PW:0,PH:0,ra:0,rb:0,builds:0,ms:0,draws:0,skips:0,key:'',AB:0,B:0,vis:null,gc:'#86c25e'},PKZ=258/(160/3),PKCA=760,PKCB=360,PKW={pic:null,X0:-300,Z0:-214,PW:0,PH:0,ZO:0,builds:0,ms:0}; /* PKW: v2.20, the whole-park picture for the PARK shot (built the first time a shot runs) */ /* the picture is never taller than 760 rows above the field top or 360 below its bottom (a window taller than that shows plain ground beyond) */
function parkBuild(ra,rb,wide){ /* v2.20: wide = the whole-park picture for the PARK shot: 1.35 px per yard both ways (true proportions), X -300..420, Z -214..210, with the farmland and the east woods; otherwise the game-scale picture of v2.19, byte for byte */
 const t0=performance.now(),WD=!!wide,ppy=WD?1.35:12,zs=WD?1.35:PKZ,K=zs/ppy,FW=160/3,X0=WD?-300:PK.X0,X1=WD?420:PK.X1,Z0=WD?-214:-(ra+3)/PKZ,Z1=WD?210:FW+(rb+3)/PKZ,ZO=Math.round(-Z0*zs),PW=Math.round((X1-X0)*ppy),PH=Math.round((Z1-Z0)*zs);
 const cv2=document.createElement('canvas');cv2.width=PW;cv2.height=PH;const c=cv2.getContext('2d');c.imageSmoothingEnabled=false;
 const sx=x=>Math.round((x-X0)*ppy),sz=z=>Math.round(ZO+z*zs),wx=px=>X0+px/ppy,wz=py=>(py-ZO)/zs;
 const rn=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)},h2=(a,b)=>rn(a*374.7+b*91.3);
 const fr=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const R=(x0,z0,x1,z1,col)=>{const a=sx(x0),b=sz(z0),e=sx(x1),f=sz(z1);if(e<0||a>PW||f<0||b>PH)return;c.fillStyle=col;c.fillRect(a,b,Math.max(1,e-a),Math.max(1,f-b))};
 const disc=(cx0,cy,r,col)=>{c.fillStyle=col;for(let y=-r;y<=r;y++){const hw=Math.round(Math.sqrt(Math.max(0,r*r-y*y+r*.4)));c.fillRect(cx0-hw,cy+y,hw*2+1,1)}};
 const ell=(cx0,cz,rx,rz,col)=>{const y0=sz(cz-rz),y1=sz(cz+rz);if(y1<0||y0>PH)return;const ry=(y1-y0)/2||1,my=(y0+y1)/2,rxp=rx*ppy,mx=sx(cx0);c.fillStyle=col;
  for(let y=Math.max(0,y0);y<Math.min(PH,y1);y++){const t=(y+.5-my)/ry;if(Math.abs(t)>1)continue;const hw=Math.round(rxp*Math.sqrt(1-t*t));c.fillRect(mx-hw,y,hw*2,1)}};
 const polyS=(pts,col)=>{let mn=1e9,mx=-1e9;pts.forEach(p=>{mn=Math.min(mn,p[1]);mx=Math.max(mx,p[1])});mn=Math.max(0,Math.floor(mn));mx=Math.min(PH-1,Math.ceil(mx));c.fillStyle=col;
  for(let y=mn;y<=mx;y++){const xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))xs.push(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
   xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2){const x0=Math.round(xs[i]),x1=Math.round(xs[i+1]);if(x1>x0)c.fillRect(x0,y,x1-x0,1)}}};
 const polyW=(pts,col)=>polyS(pts.map(p=>[sx(p[0]),sz(p[1])]),col);
 const lineS=(x0,y0,x1,y1,col,th)=>{th=th||1;x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),stx=x0<x1?1:-1,sty=y0<y1?1:-1;let err=dx+dy;c.fillStyle=col;
  for(let n=0;n<5000;n++){c.fillRect(x0,y0,th,th);if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=stx}if(e2<=dx){err+=dx;y0+=sty}}};
 const lineW=(a,b,col,th)=>lineS(sx(a[0]),sz(a[1]),sx(b[0]),sz(b[1]),col,th);
 const OLC='#14203a';
 /* ground, with the 12-yard mowing stripes */
 fr(0,0,PW,PH,PK.gc);for(let k=WD?-30:-20;k<(WD?40:30);k++){const a=sx(k*12),b=sx(k*12+6);if(b>0&&a<PW)fr(a,0,b-a,PH,'#7fbb58')}
 if(WD){ /* the east woods floor and the farmland to the west (from the mock-up's drawPark) */
  R(214,-320,420,320,'#2d6a34');
  const vn=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf),a=h2(xi,zi),b=h2(xi+1,zi),c2=h2(xi,zi+1),d=h2(xi+1,zi+1);return a+(b-a)*u+(c2-a)*v+(a-b-c2+d)*u*v};
  const xr=z=>-34+(vn(z*.03,5)-.5)*9+Math.sin(z*.11)*1.2,T=-125,Bm=125,BV=26,lim=z=>{let l=xr(z);if(z<T+BV)l+=BV-(z-T);else if(z>Bm-BV)l+=BV-(Bm-z);return l};
  const edge=[[lim(T),T]];for(let z=T+2;z<=Bm-2;z+=4)edge.push([lim(z),z]);edge.push([lim(Bm),Bm]);
  polyW(edge.map(p=>[p[0]+7,p[1]]).concat(edge.slice().reverse()),'#dbc99a');polyW([[-300,T]].concat(edge).concat([[-300,Bm]]),'#5f6a38');
  const FPL=['#586336','#657039','#6a7340','#5d6836','#6b6a3c'],cell=5;
  for(let X=-300;X<-20;X+=cell)for(let Z=T;Z<Bm;Z+=cell){if(X+cell>lim(Z+cell/2)-1)continue;const v=vn(X*.06,Z*.06)*.6+vn(X*.23+9,Z*.23)*.4,k=Math.min(4,Math.floor(v*5));R(X,Z,X+cell,Z+cell,FPL[k]);
   if(ppy>=1.2){const r=h2(X*1.7,Z*2.3);if(r<.35)R(X+1,Z+1,X+cell-1.5,Z+cell-2,FPL[(k+1+(r*10|0))%5])}}}
 /* woods floor and the highway: only where the picture reaches that far (a tall window) */
 R(-260,-320,420,-122,'#2d6a34');
 R(-260,-161,420,-139,'#6a727c');R(-260,-161,420,-160,'#aab2bb');R(-260,-140,420,-139,'#aab2bb');for(let X=-260;X<420;X+=14)R(X,-150.5,X+7,-149.5,'#e7d36a');
 /* baseball and softball grounds (from the mock-up's diamond()) */
 const diamond=(hx,hz,phi,s,rOut)=>{const f=[Math.cos(phi),Math.sin(phi)],r=[-f[1],f[0]],P=(a,b)=>[hx+f[0]*a+r[0]*b,hz+f[1]*a+r[1]*b];
  const sec=[[hx,hz]];for(let i=-20;i<=20;i++){const an=i/20*Math.PI/4;sec.push(P(rOut*Math.cos(an),rOut*Math.sin(an)))}polyW(sec,'#9bd36f');
  const d=21.2*s,cen=P(d,0),dr=34*s;ell(cen[0],cen[1],dr,dr,'#d99a62');ell(hx,hz,9*s,9*s,'#d99a62');
  polyW([P(8*s,0),P(d,-d+4*s),P(2*d-8*s,0),P(d,d-4*s)],'#7fbf5a');ell(...P(d,0),3.2*s,3.2*s,'#d99a62');
  lineW(P(0,0),P(rOut*.7071,-rOut*.7071),'#ffffff',1);lineW(P(0,0),P(rOut*.7071,rOut*.7071),'#ffffff',1);
  const bs=Math.max(2,Math.round(2*s*ppy*.6));[P(d,-d),P(2*d,0),P(d,d)].forEach(p=>fr(sx(p[0])-bs,sz(p[1])-(bs>>1),bs*2,Math.max(2,bs),'#fff'));fr(sx(hx)-bs,sz(hz)-1,bs*2,Math.max(2,bs),'#fff')};
 const BB={x:97.4,z:-23.6,phi:-2.309},SA={x:135.5,z:-23.8,phi:-1.125},SB={x:42.7,z:82.5,phi:Math.PI/2},SC={x:89.5,z:82.5,phi:Math.PI/2};
 diamond(BB.x,BB.z,BB.phi,1,104);diamond(SA.x,SA.z,SA.phi,.88,68);diamond(SB.x,SB.z,SB.phi,.64,52);diamond(SC.x,SC.z,SC.phi,.69,52);
 /* the apron round the field and the gravel path: the mock-up's sand colors are toned down so the white sideline keeps its edge, plus a dark shadow row band hugging the field */
 R(-8,-4,128,59,'#a99f78');R(-12,58.5,128,70,'#b3a984');R(121,-4,137,70,'#a99f78');
 fr(sx(-8),sz(0)-3,sx(128)-sx(-8),3,'rgba(24,22,10,.38)');fr(sx(-8),sz(FW),sx(128)-sx(-8),3,'rgba(24,22,10,.38)');
 /* the parking lot with its dirt stain (only reached on a very wide window) */
 polyW([[137,22],[196,0],[211,136],[155,130],[138,70]],'#d8c9a0');polyW([[140,24],[194,3],[207,134],[157,126],[141,70]],'#a4aab1');
 polyW([[140,62],[196,45],[205,58],[145,75]],'#abaaa8');polyW([[148,64],[190,52],[197,57],[151,70]],'#b4ab9d');
 if(ppy>=1.8){ const lx=z=>z<70?142:141.6+(z-70)/56*15.7,rx=z=>194.1+(z-2.6)/131.8*13.1;for(let z=84;z<=126;z+=7)lineW([lx(z)+3,z],[rx(z)-3,z],'#e9edf1',1);for(let z=30;z<=44;z+=7)lineW([lx(z)+3,z],[rx(z)-3,z],'#e9edf1',1)}
 /* standing things, far to near */
 const treeAt=(x,z,r)=>{const bx=sx(x),by=sz(z),R2=Math.max(2,Math.round(r*ppy*.9)),th=Math.round(R2*.8),tr=Math.max(1,Math.round(R2*.18));
  if(bx<-R2*2||bx>PW+R2*2||by<-R2*4||by>PH+R2*3)return;
  fr(bx-R2+1,by-1,R2*2,Math.max(1,Math.round(R2*.35)),'rgba(0,0,0,.16)');fr(bx-tr,by-th,tr*2,th,'#5a3b22');const cy=by-th-Math.round(R2*.6);
  disc(bx,cy,R2+1,'#173d22');disc(bx,cy,R2,'#2f8b3e');disc(bx+Math.round(R2*.18),cy+Math.round(R2*.22),Math.max(1,Math.round(R2*.72)),'#26753a');disc(bx-Math.round(R2*.28),cy-Math.round(R2*.3),Math.max(1,Math.round(R2*.42)),'#4fae4e');
  if(R2>=7){fr(bx-Math.round(R2*.5),cy+Math.round(R2*.1),2,2,'#3d9a44');fr(bx+Math.round(R2*.25),cy-Math.round(R2*.2),2,2,'#3d9a44')}};
 const fenceH=(x0,x1,z,hy)=>{const a=sx(x0),b=sx(x1),y=sz(z),hp=Math.max(1,Math.round(hy*ppy));if(b<0||a>PW||y<-hp||y>PH+4)return;
  const A=Math.max(0,a),B=Math.min(PW,b);for(let X=A;X<B;X++){for(let k=0;k<hp;k++){if(((X+k)&3)===0||((X-k+400)&3)===0)fr(X,y-hp+k,1,1,'#b4bfca')}}
  fr(A,y-hp,B-A,1,'#e8edf2');fr(A,y-1,B-A,1,'#8793a0');const gap=Math.round(3*ppy);for(let X=a;X<=b;X+=gap){if(X<0||X>PW)continue;fr(X-1,y-hp-1,2,hp+2,'#7a8591');fr(X-1,y-hp-1,1,hp+2,'#a5b0bb')}};
 const fenceV=(x,z0,z1,hy)=>{const X=sx(x),ya=sz(z0),yb=sz(z1),hp=Math.max(1,Math.round(hy*ppy));if(X<-3||X>PW+3)return;
  fr(X,ya-hp,1,yb-ya,'#cfd7df');fr(X,ya,1,yb-ya,'#8793a0');const gap=Math.max(3,Math.round(3*ppy*K));for(let y=ya;y<=yb;y+=gap)fr(X-1,y-hp,2,hp,'#7a8591')};
 const box=o=>{const x0=sx(o.x),W2=Math.round(o.w*ppy),yb=sz(o.zf),hh=Math.round(o.h*ppy),dd=Math.max(2,Math.round(o.d*ppy*K));if(x0>PW||x0+W2<0||yb<0||yb-hh-dd>PH)return;
  const ov=Math.max(1,Math.round(ppy*.25));if(ppy>=3)fr(x0-ov-1,yb-hh-dd-1,W2+ov*2+2,dd+hh+2,OLC);fr(x0,yb-hh,W2,hh,o.wall);fr(x0-ov,yb-hh-dd,W2+ov*2,dd,o.roof);
  fr(x0-ov,yb-hh-dd,W2+ov*2,Math.max(1,Math.round(dd*.25)),o.roofHi||o.roof);fr(x0-ov,yb-hh-Math.max(1,Math.round(ppy*.12)),W2+ov*2,Math.max(1,Math.round(ppy*.3)),o.eave||'#1c6f66');
  if(o.dark)fr(x0+Math.round(W2*(o.dk||.2)),yb-hh+Math.round(hh*.3),Math.round(W2*(o.dw||.6)),Math.round(hh*.55),o.dark);return{x0,W:W2,yb,hh,dd}};
 const concession=()=>{const b=box({x:137,zf:47,w:8,d:20,h:4,wall:'#f3e8c8',roof:'#2fa093',roofHi:'#47bdaf',eave:'#1c6f66'});if(!b||ppy<3)return;
  const wx0=b.x0+Math.round(b.W*.12),ww=Math.round(b.W*.5),wy=b.yb-Math.round(b.hh*.78),wh=Math.round(b.hh*.5);fr(wx0,wy,ww,wh,'#27394c');fr(wx0+1,wy+1,Math.max(1,ww>>1),Math.max(1,wh>>2),'#4d6a86');
  const aw=Math.max(3,Math.round(ppy*.5)),st=Math.max(2,Math.round(ppy*.4));for(let i=0;i<ww+4;i+=st)fr(wx0-2+i,wy-aw,st,aw,(i/st|0)%2?'#ffffff':'#e23b4a');fr(b.x0+Math.round(b.W*.7),b.yb-Math.round(b.hh*.72),Math.round(b.W*.18),Math.round(b.hh*.72),'#7a4a28');
  for(const pz of[32,41]){const tx=sx(128),ty=sz(pz),w=Math.round(4*ppy),h=Math.max(2,Math.round(ppy*.3));fr(tx,ty-h*2,w,h,OLC);fr(tx,ty-h*2,w,h-1,'#a8794a');fr(tx,ty-h,w,h,'#7d5733')}};
 const GL={P:["####.","#...#","#...#","####.","#....","#....","#...."],R:["####.","#...#","#...#","####.","#.#..","#..#.","#...#"],E:["#####","#....","#....","####.","#....","#....","#####"],S:[".####","#....","#....",".###.","....#","....#","####."]};
 const pressBox=()=>{const b=box({x:62.5,zf:75,w:8,d:6,h:3.4,wall:'#ece6d6',roof:'#9aa6b2',roofHi:'#b8c3ce',eave:'#6b7886',dark:'#27394c',dk:.1,dw:.8});
  if(b&&ppy>=7){const t='PRESS',x=b.x0+Math.round(b.W/2-(t.length*6-1)/2),y=b.yb-Math.round(b.hh*.62);for(let i=0;i<t.length;i++){const g=GL[t[i]];for(let r=0;r<7;r++)for(let q=0;q<5;q++)if(g[r][q]==='#')fr(x+i*6+q,y+r,1,1,'#e8eef5')}}};
 /* the container is the brightest thing near the field: its white is cut back a little so it does not shout */
 const container=()=>{const b=box({x:50,zf:73,w:7.5,d:3,h:2.6,wall:'#b9bec5',roof:'#cfd4d9',roofHi:'#dde1e5',eave:'#7d858d'});
  if(b&&ppy>=4){for(let x=b.x0+3;x<b.x0+b.W-2;x+=3)fr(x,b.yb-b.hh+1,1,b.hh-2,'#9aa1a9');fr(b.x0+b.W-Math.round(b.W*.12),b.yb-b.hh+2,Math.max(1,Math.round(b.W*.04)),b.hh-4,'#80868e')}};
 const backstop=(hx,hz,phi,r)=>{const f=phi+Math.PI,pts=[];for(let i=-4;i<=4;i++){const a=f+i*.2;pts.push([hx+Math.cos(a)*r,hz+Math.sin(a)*r])}const th=Math.max(1,Math.round(ppy*.3));
  for(let i=0;i<pts.length-1;i++){lineW(pts[i],pts[i+1],'#8793a0',th);lineW([pts[i][0],pts[i][1]-.5],[pts[i+1][0],pts[i+1][1]-.5],'#cfd7df',1)}};
 const bleachers=(x0,x1,zf,tiers,seed)=>{const Xa=sx(x0),W2=sx(x1)-Xa,base=sz(zf),th=Math.max(2,Math.round(ppy*.62));if(Xa>PW||Xa+W2<0||base<0||base-(tiers+1)*th>PH)return;
  if(ppy>=3)fr(Xa-1,base-tiers*th-2,W2+2,tiers*th+2+Math.max(1,Math.round(ppy*.3)),OLC);
  for(let i=tiers-1;i>=0;i--){const y=base-(i+1)*th;fr(Xa,y,W2,th,'#6f7d8b');fr(Xa,y,W2,Math.max(1,Math.round(th*.4)),'#d6dde5');
   const sp=Math.max(4,Math.round(ppy*.55));if(ppy>=6)for(let x=Xa+3;x<Xa+W2-3;x+=sp){const r=h2(x+seed,i*7);if(r<.55){const col=['#2b66ff','#e23b4a','#ffd400','#ffffff','#8f6bd8','#2eb06a'][Math.floor(r*40)%6];
    fr(x,y-Math.round(ppy*.32),Math.max(2,Math.round(ppy*.26)),Math.max(2,Math.round(ppy*.32)),col);fr(x,y-Math.round(ppy*.5),Math.max(2,Math.round(ppy*.26)),Math.max(1,Math.round(ppy*.2)),'#e0a878')}}}
  fr(Xa,base-tiers*th-Math.max(2,Math.round(ppy*.3)),W2,1,'#aeb8c2')};
 const bench=(x,zf,w,col)=>{const Xa=sx(x),W2=Math.round(w*ppy),y=sz(zf),h=Math.max(2,Math.round(ppy*.35));if(Xa>PW||Xa+W2<0)return;
  if(ppy>=3){fr(Xa,y-h*2,W2,h*2,OLC);fr(Xa+1,y-h*2+1,W2-2,h-1,'#cfd6de');fr(Xa+1,y-h,W2-2,h-1,'#8a96a3')}
  if(ppy>=6)for(let i=0;i<Math.floor(w/1.6);i++){const px=Xa+3+i*Math.round(1.6*ppy);fr(px,y-h*2-Math.round(ppy*.55),Math.round(ppy*.5),Math.round(ppy*.5),col);fr(px,y-h*2-Math.round(ppy*.1),Math.round(ppy*.5),Math.round(ppy*.12),'#fff')}};
 const dugout=(x,zf,w)=>{box({x,zf,w,d:3,h:1.5,wall:'#5c6670',roof:'#8d98a4',roofHi:'#aeb8c2',eave:'#4a535c',dark:'#1b2230',dk:.1,dw:.8})};
 const car=(x,z,col)=>{const X=sx(x),y=sz(z),w=Math.round(4*ppy),h=Math.max(2,Math.round(1.2*ppy));if(ppy<3||X>PW||X+w<0)return;
  fr(X-1,y-h*2-1,w+2,h*2+2,OLC);fr(X,y-h*2,w,h*2,col);fr(X+Math.round(w*.2),y-h*2+1,Math.round(w*.6),Math.max(1,h-1),'#9ad0ee');fr(X+1,y-h,2,2,'#111');fr(X+w-3,y-h,2,2,'#111')};
 /* trees: the mock-up's scatter, kept off the field, the diamonds, the lot and the highway */
 const TREES=[];{const inD=(x,z,o,r)=>{const dx=x-o.x,dz=z-o.z;if(Math.hypot(dx,dz)>r)return false;let a=Math.atan2(dz,dx)-o.phi;a=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(a)<Math.PI/4+.3};
  const free=(x,z)=>{if(x>-12&&x<130&&z>-8&&z<82)return false;if(inD(x,z,BB,112)||Math.hypot(x-82.8,z+39.7)<38)return false;if(inD(x,z,SA,70)||Math.hypot(x-143.6,z+40.7)<30)return false;
   if(inD(x,z,SB,56)||inD(x,z,SC,56))return false;if(x>128&&x<212&&z>0&&z<140)return false;if(z>-166&&z<-134)return false;if(x<-30)return false;if(x>-130&&x<30&&z>112&&z<210&&x<14)return false;return true};
  let n=0;for(let x=-32;x<324;x+=4)for(let z=-214;z<210;z+=4){const forest=(x>214)||(z<-120&&x>40)||(x>150&&z<-60),p=forest?.9:(x>130&&z>140?.5:.07);
   if(rn(n++)<p){const X=x+(rn(n++)-.5)*5,Z=z+(rn(n++)-.5)*5;if(X>X0-8&&X<X1+8&&Z>Z0-12&&Z<Z1+8&&free(X,Z))TREES.push([X,Z,(forest?2.4:2)+rn(n++)*1.4]);else n++}}}
 const items=[];TREES.forEach(t=>items.push([t[1],()=>treeAt(t[0],t[1],t[2])]));
 items.push([-3,()=>fenceH(-6,126,-3,1)],[57.8,()=>fenceH(-6,126,57.8,1)],[-2,()=>fenceV(-6,-3,57.8,1)],[-2,()=>fenceV(126,-3,57.8,1)]);
 items.push([-5.5,()=>bleachers(32,44,-5.5,3,11)],[66.5,()=>bleachers(16,32,66.5,3,5)],[66.5,()=>bleachers(36,48,66.5,3,23)],[66.5,()=>bleachers(78,94,66.5,4,41)]);
 items.push([-13,()=>dugout(68,-12,9)],[-13,()=>dugout(84,-12,9)],[BB.z+5,()=>backstop(BB.x,BB.z,BB.phi,6)],[SA.z+4,()=>backstop(SA.x,SA.z,SA.phi,4.5)],[SB.z+4,()=>backstop(SB.x,SB.z,SB.phi,4)],[SC.z+4,()=>backstop(SC.x,SC.z,SC.phi,4)]);
 items.push([20,concession],[56,()=>bench(20,56.2,14,'#22348a')],[56,()=>bench(86,56.2,14,'#e23b4a')],[73,container],[75,pressBox]);
 [[152,88,'#e23b4a'],[160,88,'#2b66ff'],[170,90,'#d8d8d8'],[184,89,'#2eb06a'],[154,100,'#ffd400'],[168,101,'#8f6bd8'],[188,103,'#e23b4a'],[158,113,'#2b66ff'],[176,116,'#d8d8d8'],[190,120,'#ffd400'],[166,124,'#2eb06a'],[160,36,'#d8d8d8'],[178,38,'#e23b4a'],[170,76,'#2b66ff']].forEach(q=>items.push([q[1],()=>car(q[0],q[1],q[2])]));
 items.sort((a,b)=>a[0]-b[0]);items.forEach(i=>i[1]());
 if(WD){PKW.pic=cv2;PKW.PW=PW;PKW.PH=PH;PKW.ZO=ZO;PKW.builds++;PKW.ms=performance.now()-t0;return cv2}
 PK.pic=cv2;PK.PW=PW;PK.PH=PH;PK.ZO=ZO;PK.ra=ra;PK.rb=rb;PK.builds++;PK.ms=performance.now()-t0;PK.key='';return cv2}
/* sizes the backdrop canvas (#cbg) for the current screen: it has the same pixel grid as #c and reaches AB rows above its top row and B rows below its bottom row, covering the whole window under the banner */
function parkFit(s,top,chh,GH,bh){
 if(!cvB)return;
 const AB=Math.max(0,Math.ceil((top-bh)/s)),B=Math.max(0,Math.ceil((GH-(top+chh))/s)),rows=AB+(258+HR)+B,cw=cv.width;
 if(cvB.width!==cw||cvB.height!==rows){cvB.width=cw;cvB.height=rows;BX.imageSmoothingEnabled=false;PK.key=''}
 PK.AB=AB;PK.B=B;const t=top-AB*s;PK.vt=Math.max(0,(bh-t)/s);cvB.style.top=t+'px';cvB.style.height=rows*s+'px';cvB.style.clipPath=t<bh?'inset('+(bh-t)+'px 0 0 0)':'none'}
/* each frame on the game screen: make the picture the first time (and again only when the screen needs more rows than it has), then copy the slice that is visible */
function parkDraw(on){
 if(!cvB)return;
 if(PK.vis!==on){PK.vis=on;cvB.style.visibility=on?'visible':'hidden';PK.key=''}
 if(!on)return;
 const rowTop=PK.AB+HR,below=PK.B,needA=Math.min(rowTop,PKCA),needB=Math.min(below,PKCB);
 if(!PK.pic||PK.ra<needA||PK.rb<needB){const up=n=>Math.ceil((n+8)/64)*64;parkBuild(Math.min(PKCA+8,Math.max(PK.ra,up(needA))),Math.min(PKCB+8,Math.max(PK.rb,up(needB))))}
 const L=Math.round(cam.x*PPY)+(10-PK.X0)*PPY,key=L+'|'+(FLIP?1:0)+'|'+W+'|'+cvB.height+'|'+rowTop+'|'+PK.builds;
 if(key===PK.key){PK.skips++;return}PK.key=key;PK.draws++;
 const bw=cvB.width,bh2=cvB.height;BX.setTransform(1,0,0,1,0,0);BX.clearRect(0,0,bw,bh2);
 const dx0=Math.max(0,-L),sx0=L+dx0,w=Math.min(bw-dx0,PK.PW-sx0);
 BX.fillStyle=PK.gc;BX.fillRect(0,0,bw,rowTop);BX.fillRect(0,rowTop+258,bw,bh2-rowTop-258);
 if(w<=0)return;
 BX.save();if(FLIP){BX.translate(bw,0);BX.scale(-1,1)}
 const sy0=Math.max(0,PK.ZO-rowTop),h0=PK.ZO-sy0;if(h0>0)BX.drawImage(PK.pic,sx0,sy0,w,h0,dx0,rowTop-h0,w,h0); /* above the field top */
 const sy1=PK.ZO+258,h1=Math.min(bh2-rowTop-258,PK.PH-sy1);if(h1>0)BX.drawImage(PK.pic,sx0,sy1,w,h1,dx0,rowTop+258,w,h1); /* below the field bottom */
 BX.restore()}
/* ===== v2.20: THE PARK SHOT =====
   A short zoomed-out look at the park (no players): once before the opening kickoff of a hand-played game and at each change of possession (when startMyDrive or the opponent drive begins a new drive).
   G.mode is 'park' for its length, so update() runs no clock and no play; the camera cam.x keeps easing exactly as before, and the shot is drawn from the LIVE cam.x, so it starts and ends on the normal game view.
   The zoom is the mock-up's: 12 px per yard (squeezed sideways, K .403) -> 3.8 (K 1) -> 1.35 px per yard (true proportions), ease out, hold, ease back (PARK_MS in all). It is drawn on the backdrop canvas #cbg (the field canvas #c and the figure layers are left empty),
   from pictures only: the scenery (PK.pic at the game scale, PKW for the whole park), the field (a picture of the whole game field with its lines and numbers, and a small turf picture with 1-pixel lines), blended by the zoom. Nothing is saved; leaving the game, a hidden page or any error ends it at once. */
const PARK_MS=1500,PARK_CUT=200,PARK_OUT=.4,PARK_HOLD=.2,PARK_RM=900; /* total length, the length of a cut-short ending, share of the time zooming out, share held, the still shot with reduced motion (ms) */
const PS={on:false,g:null,t:0,dur:0,then:null,cut:null,rm:false,prev:'banner',ready:false,runs:0,skips:0,cancels:0,frames:0,ms:0,max:0,bms:0,openG:null,fine:null,cf:null,fkey:'',fms:0,err:null};
function parkWant(){let on=true;try{on=pvIsOn()&&!presQuick()}catch(e){}   /* v4.31: PRESENTATION QUICK = no park shots, no final pull-out */
 return !window.__PARKOFF&&on&&!PS.on&&GMD&&!!G&&!G.online&&!OL.on&&!LV.on&&!DS.on&&!TURN.on&&!document.hidden&&!!cvB&&!PBP.on&&G.mode!=='park'}
function parkRun(then){
 if(!parkWant()){then();return}
 let ok=false;
 try{const rm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  PS.on=true;PS.g=G;PS.t=0;PS.dur=rm?PARK_RM:PARK_MS;PS.then=then;PS.cut=null;PS.rm=rm;PS.prev=G.mode;PS.ready=false;PS.runs++;
  G.mode='park';ctrl.ptr=false;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null;ok=true}catch(e){PS.on=false}
 if(!ok)then()}
const parkEs=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
function parkZ(){const P=PS;
 if(P.cut)return P.cut.z*(1-parkEs((P.t-P.cut.t0)/PARK_CUT));
 if(P.rm)return 1;
 const o=P.dur*PARK_OUT,h=P.dur*PARK_HOLD,t=P.t;
 return t<o?parkEs(t/o):t<o+h?1:parkEs(1-(t-o-h)/(P.dur-o-h))}
function parkStep(dt){const P=PS;if(!P.on)return;
 if(!P.ready){try{parkPrep()}catch(e){PS.err=e;console.error(e);parkEnd(true)}return} /* the pictures are made on the first step (once per session); the clock of the shot starts after that */
 if(P.skipDt){P.skipDt=false;return}
 P.t+=dt*1000;
 if(P.cut){if(P.t-P.cut.t0>=PARK_CUT)parkEnd(true)}else if(P.t>=P.dur)parkEnd(true)}
function parkEnd(run){const P=PS;if(!P.on)return;P.on=false;const th=P.then;P.then=null;P.g=null;P.cut=null;PK.key='';if(!run)P.cancels++;
 try{if(G&&G.mode==='park')G.mode=(P.prev==='pbp'?'banner':P.prev)||'banner'}catch(e){}
 if(run&&th)th()}
function parkSkip(){const P=PS;if(!P.on||P.t<120||P.cut)return;P.skips++;
 if(P.rm){parkEnd(true);return}
 const z=parkZ();if(z<.01){parkEnd(true);return}
 P.cut={t0:P.t,z}}
document.addEventListener('pointerdown',()=>{if(PS.on)parkSkip()},true);
document.addEventListener('keydown',e=>{if(PS.on&&(e.key==='Escape'||e.key==='Enter'||e.key===' '))parkSkip()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&PS.on)parkEnd(true)});
/* a picture made smaller in halving steps, so thin lines average out instead of dropping out */
function parkShrink(src,tw,th){let s=src,w=s.width,h=s.height;
 while(w>tw||h>th){const nw=w>tw*2?Math.ceil(w/2):tw,nh=h>th*2?Math.ceil(h/2):th,c=document.createElement('canvas');c.width=nw;c.height=nh;const g=c.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}g.drawImage(s,0,0,w,h,0,0,nw,nh);s=c;w=nw;h=nh}
 return s}
/* the two field pictures of this game and look: PS.fine = the game's own field (turf, lines, numbers, end zone names, posts, no LOS or first-down lines) for all 120 yards at the game scale (1440 x FB rows, the field band is rows FT..FB);
   PS.cf = the whole field at 1.35 px per yard (the turf picture made smaller, plus the mock-up's 1-pixel lines) with a 10 pixel margin. Made again only when the look, the drive direction or a team changes. */
function parkField(){
 const look=flGet(),key=look+'|'+flMidGet()+'|'+flEzGet()+'|'+(wxRain()?1:0)+'|'+(FLIP?1:0)+'|'+S.name+'|'+G.opp.name+'|'+(G.lv?1:0)+'|'+myC().c+'|'+myC().d+'|'+G.oc.c+'|'+G.oc.d;
 if(PS.fkey===key&&PS.fine&&PS.cf)return;
 const t0=performance.now(),c0=document.createElement('canvas');c0.width=1440;c0.height=FB;const g=c0.getContext('2d');g.imageSmoothingEnabled=false;
 const sv={cx,W,VW,x:cam.x,m:G.mode};cx=g;W=1440;VW=1440/PPY;cam.x=-10;G.mode='over';
 try{drawField()}finally{cx=sv.cx;W=sv.W;VW=sv.VW;cam.x=sv.x;G.mode=sv.m}
 const M=10,tw=Math.round(120*1.35),th=Math.round(160/3*1.35),sm=parkShrink(flPic(look,FLIP),tw,th),cf=document.createElement('canvas');cf.width=tw+2*M;cf.height=th+2*M;
 const q=cf.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(sm,M,M);q.fillStyle='#f4f7f2';
 for(let k=0;k<=24;k++){const w=(k===2||k===22)?2:1;q.fillRect(M+Math.round(k*5*1.35)-(w>>1),M,w,th)}
 q.fillRect(M,M,tw,2);q.fillRect(M,M+th-2,tw,2);
 PS.fine=c0;PS.cf=cf;PS.fkey=key;PS.fms=performance.now()-t0}
/* the camera at zoom z (0 = the game view, .5 = between drives, 1 = the whole park): the mock-up's keyframes, the game view's centre taken from the live camera */
function parkCam(z){
 const bw=cvB.width,bh=cvB.height,yc0=PK.AB+HR+129,yc1=(PK.vt+bh)/2,cx0=cam.x+10+bw/24;
 const A=z<.5?[12,cx0,160/6,PKZ/12,0]:[3.8,64,24,1,.5],B=z<.5?[3.8,64,24,1,.5]:[1.35,78,-5,1,1],u=(z-A[4])/(B[4]-A[4]);
 return{ppy:A[0]*Math.pow(B[0]/A[0],u),cx:A[1]+(B[1]-A[1])*u,cz:A[2]+(B[2]-A[2])*u,K:A[3]+(B[3]-A[3])*u,yc:yc0+(yc1-yc0)*z}}
function parkPrep(){const t0=performance.now();parkDraw(true);if(!PKW.pic)parkBuild(0,0,true);parkField();LOWX.clearRect(0,0,cv.width,cv.height);figClear();PS.ready=true;PS.skipDt=true;PS.bms=performance.now()-t0}
function parkShot(){
 const t0=performance.now(),P=PS;
 if(!P.ready)parkPrep();
 const bw=cvB.width,bh=cvB.height,z=parkZ(),m=parkCam(z),ppy=m.ppy,zsc=ppy*m.K,R=Math.round;
 const X2=X=>bw/2+(X-m.cx)*ppy,Z2=Z=>m.yc+(Z-m.cz)*zsc,fx0=X2(0),fx1=X2(120),rx=FLIP?bw-fx1:fx0,rw=fx1-fx0,ry=Z2(0),rh=Z2(160/3)-ry;
 const fu=(ppy-3.8)/4.2,fa=ppy>=8?1:ppy<=3.8?0:fu*fu*(3-2*fu),B=BX;
 B.setTransform(1,0,0,1,0,0);B.globalAlpha=1;B.fillStyle=PK.gc;B.fillRect(0,0,bw,bh);B.imageSmoothingEnabled=false;
 B.save();if(FLIP){B.translate(bw,0);B.scale(-1,1)} /* the whole-park scenery, at its own scale (1.35 px per yard) */
 B.drawImage(PKW.pic,R(X2(PKW.X0)),R(Z2(PKW.Z0)),R(PKW.PW*ppy/1.35),R(PKW.PH*zsc/1.35));B.restore();
 const sc=ppy/1.35,sz=zsc/1.35;B.drawImage(P.cf,R(rx-10*sc),R(ry-10*sz),R(P.cf.width*sc),R(P.cf.height*sz)); /* the small field, 1 px lines */
 if(fa>.004){B.save();B.globalAlpha=fa;B.imageSmoothingEnabled=ppy<11.99;try{B.imageSmoothingQuality='medium'}catch(e){}
  B.save();B.beginPath();B.rect(0,0,bw,bh);B.rect(R(rx),R(ry),R(rw),R(rh));B.clip('evenodd');if(FLIP){B.translate(bw,0);B.scale(-1,1)} /* the game-scale scenery, with a hole where the field is */
  B.drawImage(PK.pic,R(X2(PK.X0)),R(Z2(-PK.ZO/PKZ)),R(PK.PW*ppy/12),R(PK.PH*zsc/PKZ));B.restore();
  B.drawImage(P.fine,0,FT,1440,FB-FT,R(rx),R(ry),R(rw),R(rh)); /* the game's own field */
  B.restore()}
 const d=performance.now()-t0;P.frames++;P.ms+=d;if(d>P.max)P.max=d} /* P.bms = the time to make the pictures (first step of a shot, once per session); these are the zoom frames */
function drawField(){
 cx.fillStyle='#15202f';cx.fillRect(0,GMD?FT:0,W,GMD?FB-FT:H);if(GMD)cx.clearRect(0,FT-HR,W,HR); /* v2.06: on the game screen the canvas is the field band only (FT..FB), full width: no crowd strips, no dark bands. v2.19: the headroom rows above the band are transparent: the park backdrop (#cbg, behind this canvas) shows through them */
 const cp=Math.floor(cam.x*PPY);
 if(!GMD)for(let x=0;x<W;x+=5)for(const yy of[[FT-14,FT-3],[FB+5,H-3]]){const h=(Math.imul((x+cp)/5|0,2654435761)>>>0)%97;if(h<60){cx.fillStyle=h%3?'#2a3b55':COLORS[h%8].c;cx.fillRect(x,yy[0]+(h%9),3,3)}}
 const FLK0=FLK[flGet()];FLA=FLK0;
 if(!flTurf())flTurfOld();
 /* yard lines: every 5, brighter at 10s */
 for(let yd=0;yd<=100;yd+=5){const a0=Math.round(sx(yd));if(a0<-30||a0>W+30)continue;
  cx.fillStyle='rgba(255,255,255,'+(yd%10===0?FLA.l10:FLA.l5)+')';cx.fillRect(a0-1,FT,2,FB-FT)}
 /* big painted numbers, top row upside down, arrows toward the nearer goal line */
 for(let yd=10;yd<=90;yd+=10){const a0=sx(yd);if(a0<-60||a0>W+60)continue;
  const n=yd<=50?yd:100-yd,toGoal=yd===50?0:(sx(yd<50?0:100)>a0?1:-1);
  fieldNum(n,a0,sy(36.5),false,toGoal);fieldNum(n,a0,sy(3.5),true,toGoal)}
 /* hash marks: wide and tall, every yard on both rows; sideline ticks; 5-yard ticks a little longer */
 for(let x=Math.floor(cam.x);x<cam.x+VW+1;x++){if(x<0||x>100)continue;const X=Math.round(sx(x));
  cx.fillStyle='rgba(255,255,255,.78)';cx.fillRect(X-1,Math.round(sy(14))-4,2,8);cx.fillRect(X-1,Math.round(sy(26))-4,2,8);
  const L=x%5===0?9:5;cx.fillStyle='rgba(255,255,255,.7)';cx.fillRect(X-1,FT,2,L);cx.fillRect(X-1,FB-L,2,L)}
 cx.fillStyle='#fff';cx.fillRect(sx(0)-2,FT,4,FB-FT);cx.fillRect(sx(100)-2,FT,4,FB-FT);
 if(GMD){cx.fillRect(0,FT,W,3);cx.fillRect(0,FB-3,W,3)}else{cx.fillRect(0,FT-1,W,3);cx.fillRect(0,FB-1,W,3)} /* v2.06: the sidelines sit on the very edges of the field area */
 /* midfield logo */
 if(flMidGet()===3){const mx=Math.round(sx(50)),my=Math.round(sy(20));if(mx>-60&&mx<W+60){cx.save();cx.translate(mx,my);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,34,0,6.283);cx.stroke();
   cx.fillStyle='rgba(255,255,255,.32)';cx.beginPath();for(let i=0;i<10;i++){const r=i%2?7:17,t=-Math.PI/2+i*Math.PI/5;cx.lineTo(Math.cos(t)*r,Math.sin(t)*r)}cx.closePath();cx.fill();cx.restore()}}
 /* team names in the end zones, bigger */
 for(const[x,n,c]of G.lv?[[-5,G.opp.name,G.oc.c],[105,S.name,myC().c]]:[[-5,S.name,myC().c],[105,G.opp.name,G.oc.c]]){cx.save();cx.translate(sx(x),sy(20));cx.rotate(-Math.PI/2);txt(n,0,6,Math.max(8,Math.min(14,Math.floor((FB-FT-24)/Math.max(1,String(n).length)))),c,'center');cx.restore()}   /* v4.40 (#98 4): a long team name shrinks to fit its end zone */
 /* goal posts and pylons */
 flPosts();
 for(const px of[0,100])for(const py of[FT,FB]){const a=Math.round(sx(px));cx.fillStyle='#ff7a1a';cx.fillRect(a-3,py-3,6,6);cx.fillStyle='#ffd0a0';cx.fillRect(a-3,py-3,6,2)}
 if(G.mode!=='over'&&!(typeof PGS!=='undefined'&&PGS.on)){cx.fillStyle='#4df0ff';cx.fillRect(sx(G.los)-1,FT,2,FB-FT);if(G.fd<100){cx.fillStyle='#ffd400';cx.fillRect(sx(G.fd)-1,FT,2,FB-FT)}}}
/* v2.18: which still pose a player takes when he is not running: linemen in the 3-point stance and everyone else but the kicker in the 2-point ready stance before the snap; ready while a play is live; standing the rest of the time */
function figStance(e){
 if(e.k==='K')return'stand';
 if(G.mode==='presnap'||G.lvPre)return e.k==='OL'||e.k==='DL'?'p3':(e.k==='QB'||e.k==='RB'||e.k==='WR'||e.k==='TE'||e.k==='LB'||e.k==='DB')?'ready':'stand';
 return G.mode==='live'&&G.play&&G.play.phase!=='done'?'ready':'stand'}
/* v2.18: the figure layer (#cfg) is cleared and given the device-pixel transform; the top layer (#ctp) gets the field transform. Called at the start of drawScene. FIG.R = device pixels per game unit (set by fit()). */
function figBegin(){
 if(!FX||!TX)return false;
 FX.setTransform(1,0,0,1,0,0);FX.globalAlpha=1;FX.clearRect(0,0,cvF.width,cvF.height);
 TX.setTransform(1,0,0,1,0,0);TX.clearRect(0,0,cvT.width,cvT.height);TX.save();TX.translate(0,-(FT-HR));FIG.dirty=true;return true}
function figClear(){
 if(!FIG.dirty||!FX||!TX)return;FIG.dirty=false;
 FX.setTransform(1,0,0,1,0,0);FX.clearRect(0,0,cvF.width,cvF.height);TX.setTransform(1,0,0,1,0,0);TX.clearRect(0,0,cvT.width,cvT.height)}
/* the figure layer in game units (the same camera transform as the field, scaled by FIG.R): used by the ball and the aim marks */
function figUnits(){FX.setTransform(FIG.R,0,0,FIG.R,0,-(FT-HR)*FIG.R)}
function drawP(e,col,dark,opt){
 const X=sx(e.x),Y=sy(e.y),x=Math.round(X),y=Math.round(Y);if(x<-30||x>W+30)return;
 const fs=FLIP?-1:1,live=G.mode==='live'&&G.play&&G.play.phase!=='done';
 /* v1.60: the pose clocks run on drawing time so a tackle plays out during the banner too */
 if(e.fall!=null)e.fall+=ANIM_DT;if(e.dive!=null)e.dive+=ANIM_DT;if(e.miss!=null){e.miss+=ANIM_DT;if(e.miss>.5)e.miss=null}
 const down=e.fall!=null||e.dive!=null;
 const sp=Math.abs(e.vx)+Math.abs(e.vy);let fr=0; /* v1.59: the stride rate follows the player's speed. v1.60: only while the play is live, so everyone stands when it ends. v2.18: the cycle has 8 frames (it had 4) over the same stride time, so fr is 1 to 8 */
 if(sp>1&&live&&!down&&e.miss==null){e.rp=(e.rp==null?(e.ph||0)*4:e.rp)+ANIM_DT*sp*1.1;fr=1+Math.floor(e.rp*2)%8}
 let jump=0;if(e.pick!=null){e.pick+=ANIM_DT;if(e.pick>.55)e.pick=null;else jump=Math.sin(Math.PI*Math.min(1,e.pick/.5))*9} /* v1.88: the interceptor jumps for the ball */
 if(e.lock&&live&&!down){e.rp=(e.rp==null?(e.ph||0)*4:e.rp)+ANIM_DT*9;fr=1+Math.floor(e.rp*2)%8} /* v1.87: a locked lineman and rusher drive their legs */
 let f=e.fc||(e.side==='me'?1:-1);if(Math.abs(e.vx)>.8)f=e.vx>0?1:-1;
 /* v1.60: tackled runner falls away from the tackler, tacklers dive at him, a missed tackle is a short lunge */
 let ang=0,ox=0;
 if(e.fall!=null){const u=Math.min(1,e.fall/.35),k=u*u*(3-2*u);ang=fs*e.fdir*k*1.52;ox=fs*e.fdir*k*3}
 else if(e.dive!=null){const u=Math.min(1,e.dive/.28),k=u*(2-u);f=e.ddir;ang=fs*e.ddir*k*1.35;ox=fs*e.ddir*k*5}
 else if(e.miss!=null){const k=Math.sin(Math.PI*Math.min(1,e.miss/.5));f=e.mdir;ang=fs*e.mdir*k*1.1;ox=fs*e.mdir*k*4}
 else if(e.lock&&live){f=e.ldir;ang=fs*e.ldir*(.17+.05*Math.sin(G.t*11+(e.ph||0)));ox=fs*e.ldir*1.5}
 const face=FLIP?-f:f;
 if(FX){ /* v2.18: the figure: a pre-drawn bitmap at the screen's own resolution (see ps.js), put on the figure layer at a device-pixel position */
  const R=FIG.R,k=R*SPR_SCALE,oy=FT-HR,run=fr>0,pose=run?'run':e.fall!=null?'stand':(e.dive!=null||e.miss!=null)?'ready':figStance(e),b=figBmp(e,pose,run?(fr-1)/8:0,face),dx=(X+ox)*R,dy=(Y-oy)*R;
  FX.setTransform(1,0,0,1,0,0);
  FX.fillStyle='rgba(0,0,0,.3)';FX.beginPath();FX.ellipse((X+ox*.6)*R,(Y-oy+FGSH[2])*R,FGSH[0]*(1+.7*Math.abs(ang))*R,FGSH[1]*R,0,0,7);FX.fill();
  if(e.stun>0)FX.globalAlpha=.55;
  let src=b.c;if(e.hit>0){src=hitTint(b);if(ANIM_DT>0)e.hit--} /* v2.40: the white flash */
  if(ang){const pv=5*k,c=Math.cos(ang),s=Math.sin(ang);FX.setTransform(c,s,-s,c,dx,dy-pv);FX.drawImage(src,-b.ax,-(b.ay-pv));FX.setTransform(1,0,0,1,0,0)}
  else FX.drawImage(src,Math.round(dx-b.ax),Math.round(dy-b.ay-Math.round(jump)*R));
  FX.globalAlpha=1}
 if(opt&&opt.ring&&!down){cx.strokeStyle=opt.ring;cx.lineWidth=1.5;cx.strokeRect(x-10,y-26,21,29)} /* v2.18: the ring and the number sit on the top layer, a little larger for the 115% figures */
 if(opt&&opt.n&&!down){const z=rsz(7,10);rstrip(''+opt.n,x,y-28,z,'center');txt(''+opt.n,x,y-28,z,opt.nc||'#fff','center')}}
/* v2.18: the ball is drawn smooth on the figure layer (over the players), in game units */
function drawBall(b){
 const x=sx(b.x),y=sy(b.y);
 if(!FX)return;
 figUnits();
 FX.fillStyle='rgba(0,0,0,.35)';FX.beginPath();FX.ellipse(x,y+1,3.3,1.1,0,0,7);FX.fill();
 const yy=y-3-(b.z||0)*5;
 FX.fillStyle='#8a4b1f';FX.beginPath();FX.ellipse(x,yy,3.4,2.2,-.2,0,7);FX.fill();
 FX.strokeStyle='#5a2d10';FX.lineWidth=.5;FX.stroke();
 FX.strokeStyle='#fff';FX.lineWidth=.55;FX.beginPath();FX.moveTo(x-1.2,yy-.1);FX.lineTo(x+1.2,yy-.1);FX.stroke();
 FX.setTransform(1,0,0,1,0,0)}
function curBall(){
 const p=G.play;
 if(G.mode==='kick')return G.bp;
 if(p&&p.phase==='air'&&p.ball)return p.ball;
 if(p&&p.phase==='jet')return{x:G.qb.x+.5,y:G.qb.y,z:0};   /* v3.20: the JET SWEEP ball is the QB's until the handoff */
 if(p&&p.runner&&p.phase!=='done')return{x:p.runner.x+.5,y:p.runner.y,z:0};
 if(p&&p.phase==='ret'&&p.ret){const c=p.ret.car;return{x:c.x-.5,y:c.y,z:c.pick!=null&&c.pick<.5?Math.sin(Math.PI*Math.min(1,c.pick/.5))*.9:0}}
 if(p&&p.phase==='back')return{x:G.qb.x+.5,y:G.qb.y,z:0};
 if(p&&p.phase==='done')return G.bp;
 if(G.mode==='presnap')return{x:G.los,y:20+BD(),z:0};
 return G.bp}
const RC=['#4ee08a','#4ea3ff','#ffd400','#ff7ad9','#c792ff'];
/* v2.09 (UI step 7): the same five receiver colors, lightened where they measured under 3:1 on the real turf (#2e7d32 / #2a7030): blue #4ea3ff 1.95 -> #a8d0ff 3.21, pink #ff7ad9 2.21 -> #ffb8f0 3.26, purple #c792ff 2.19 -> #dcc4ff 3.27 (worst stripe). Used on the game field only; the play designer and CALL A PLAY keep RC. */
const RCG=['#4ee08a','#a8d0ff','#ffd400','#ffb8f0','#dcc4ff'];
function drawRoutes(alpha,live,thin){
 G.recs.forEach((r,i)=>{
  const pts=[{x:r.x,y:r.y}];for(let k=live?r.pi:0;k<r.path.length;k++)pts.push(r.path[k]);
  if(r.cont){const a=pts[pts.length-1],b=pts.length>1?pts[pts.length-2]:{x:a.x-1,y:a.y};const ux=a.x-b.x,uy=a.y-b.y,L=Math.hypot(ux,uy)||1;pts.push({x:a.x+ux/L*5,y:clamp(a.y+uy/L*5,1,39)})}
  if(pts.length<2)return;
  const col=r.route==='run'?'#ffd400':r.hot?'#ff8a3d':RCG[i];   /* v4.09: a HOT receiver's line is orange */   /* v3.20: the run arrow is the RUN box yellow */
  cx.save();cx.globalAlpha=alpha;const lw=thin?2.5:3;cx.setLineDash([6,3]);cx.beginPath();
  pts.forEach((q,k)=>k?cx.lineTo(sx(q.x),sy(q.y)-3):cx.moveTo(sx(q.x),sy(q.y)-3));cx.strokeStyle='rgba(8,14,10,.55)';cx.lineWidth=lw+2;cx.stroke();cx.strokeStyle=col;cx.lineWidth=lw;cx.stroke();cx.setLineDash([]);   /* v4.28: brighter routes: a dark edge under a wider line */
  const e=pts[pts.length-1],f=pts[pts.length-2],ang=Math.atan2(sy(e.y)-sy(f.y),sx(e.x)-sx(f.x));
  cx.fillStyle=col;cx.translate(sx(e.x),sy(e.y)-3);cx.rotate(ang);
  if(r.cont){cx.beginPath();cx.moveTo(1.5,0);cx.lineTo(-9,-6);cx.lineTo(-9,6);cx.closePath();cx.fill()}else cx.fillRect(-1.5,-6,4.5,12); /* v2.34: line 2 -> 3, the arrowhead and the end bar x1.5 */
  cx.restore()});
 if(!live)drawRunX(alpha,thin)}
/* v3.77: QB SNEAK = a short yellow arrow from the QB, 2 yards straight ahead; POWER = a thin dashed line for the pulling guard (the backside guard: back a step, along behind the line, up through the hole) */
function drawRunX(alpha,thin){const rn=G&&G.rn;if(!rn||!G.qb)return;let pts=null,col='#ffd400',w=thin?2:3,dash=[5,3];
 if(rn.k==='sneak'){const q=G.qb;pts=[{x:q.x,y:q.y},{x:G.los+.8,y:q.y}]}
 else if(rn.k==='wing'){const q=G.qb,h=rn.hole;pts=[{x:q.x,y:q.y},{x:h.x-1,y:h.y},{x:h.x+2,y:h.y}]}   /* v4.08: SINGLE WING: the tailback's yellow arrow through the hole */
 else if(rn.k==='power'&&G.ol&&G.ol.length>=4){const gs=G.ol.slice().sort((a,b)=>a.y-b.y),hy=rn.hole.y,g=Math.abs(gs[1].y-hy)>Math.abs(gs[3].y-hy)?gs[1]:gs[3],bx=G.los-1.2;pts=[{x:g.x,y:g.y},{x:bx,y:g.y},{x:bx,y:hy},{x:G.los+1.5,y:hy}];col='#f4f4f8';w=1.5;dash=[3,3]}
 else if(rn.k==='read'&&G.recs[rn.c]){optDrawX(alpha,w);return}
 if(!pts)return;cx.save();cx.globalAlpha=alpha;cx.strokeStyle=cx.fillStyle=col;cx.lineWidth=w;cx.setLineDash(dash);cx.beginPath();pts.forEach((q,k)=>k?cx.lineTo(sx(q.x),sy(q.y)-3):cx.moveTo(sx(q.x),sy(q.y)-3));cx.stroke();cx.setLineDash([]);
 const e=pts[pts.length-1],f=pts[pts.length-2],ang=Math.atan2(sy(e.y)-sy(f.y),sx(e.x)-sx(f.x));cx.translate(sx(e.x),sy(e.y)-3);cx.rotate(ang);cx.beginPath();cx.moveTo(1.5,0);cx.lineTo(-7,-4.5);cx.lineTo(-7,4.5);cx.closePath();cx.fill();cx.restore()}
/* v3.81 READ OPTION, before the snap: the RB's yellow arrow to the hole, and a dashed yellow line for the QB's keep, around the end on the far side */
function optDrawX(alpha,w){const rn=G.rn,rb=G.recs[rn.c],q=G.qb,h=rn.hole,s=Math.sign(h.y-q.y)||1,ky=clamp(q.y-s*9,1,39),seg=(pts,dash)=>{cx.setLineDash(dash);cx.beginPath();pts.forEach((p,k)=>k?cx.lineTo(sx(p.x),sy(p.y)-3):cx.moveTo(sx(p.x),sy(p.y)-3));cx.stroke();cx.setLineDash([]);
  const e=pts[pts.length-1],f=pts[pts.length-2],ang=Math.atan2(sy(e.y)-sy(f.y),sx(e.x)-sx(f.x));cx.save();cx.translate(sx(e.x),sy(e.y)-3);cx.rotate(ang);cx.beginPath();cx.moveTo(1.5,0);cx.lineTo(-7,-4.5);cx.lineTo(-7,4.5);cx.closePath();cx.fill();cx.restore()};
 cx.save();cx.globalAlpha=alpha;cx.strokeStyle=cx.fillStyle='#ffd400';cx.lineWidth=w;
 seg([{x:rb.x,y:rb.y},{x:h.x,y:h.y}],[]);
 seg([{x:q.x,y:q.y},{x:G.los-.5,y:ky},{x:G.los+4,y:ky}],[4,4]);cx.restore()}
/* v3.81 READ OPTION, during the mesh: a pulsing yellow ring on the QB and, with tips on, TAP QB TO KEEP (short KEEP?), fading after 6 reads. Never over the read end. */
function optDrawMesh(){const p=G.play;if(!p||!p.opt||p.opt.done||G.dfo)return;const q=G.qb,x=Math.round(sx(q.x)),y=Math.round(sy(q.y)),pu=1+Math.sin(G.t*10)*.18;
 cx.strokeStyle='#ffd400';cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y-12,14*pu,18*pu,0,0,6.283);cx.stroke();
 const st=hnStrN('opt',6,8);if(st<=0)return;const sz=rsz(6,11),d=FLIP?1:-1,cs=[[x,y+16,'center'],[x+d*16,y-30,d>0?'left':'right'],[x,y-40,'center']];
 if(hnText('TAP QB TO KEEP',sz,'#ffd400',st,cs,q)||hnText('KEEP?',sz,'#ffd400',st,cs,q))HNB.opt=true}   /* every other player, the read end too, stays clear of the tip */
function aimLanding(dx,dy){
 const q=G.qb,px=sx(q.x)-dx*3.4,py=sy(q.y)-dy*1.5;
 return limitThrow(Math.max(q.x-3,FLIP?cam.x+(W-px)/PPY:px/PPY+cam.x),clamp((py-FT)/UNIT,.4,39.6))}
/* v2.46: letting go within about 30 CSS px of where the finger went down throws nothing (it was 14 drawing units) */
function cancelR(){return 30/cssK()}
function drawAim(){
 const p=G.play;if(!p)return;
 if(p.phase==='air'&&p.land){const L=p.land,pu=1+Math.sin(G.t*14)*.12;cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=1.5;cx.beginPath();cx.ellipse(sx(L.x),sy(L.y),catchR()*PPY*pu,catchR()*UNIT*pu,0,0,6.283);cx.stroke();return}
 const a=ctrl.aim;if(!a||p.phase!=='back')return;
 const dx=a.cx-a.px,dy=a.cy-a.py,q=G.qb,qx=sx(q.x),qy=sy(q.y)-6;
 if(Math.hypot(dx,dy)<cancelR()){cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.beginPath();cx.arc(qx,qy,Math.max(9,16/cssK()),0,6.283);cx.stroke();rtx('LET GO HERE TO CANCEL',qx,qy-Math.max(9,16/cssK())-5,6,11,'#fff','center');return} /* v2.46: no arc and no ring inside the cancel zone */
 cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=2;cx.beginPath();cx.moveTo(qx,qy);cx.lineTo(qx+dx,qy+dy);cx.stroke();
 const L=aimLanding(dx,dy),d=Math.max(1,Math.hypot(L.x-q.x,L.y-q.y)),lx=sx(L.x),ly=sy(L.y); const fl=floatF(L.x);
 cx.fillStyle='#fff';for(let i=1;i<=22;i++){const u=i/22,x=qx+(lx-qx)*u,y=qy+(ly-qy)*u-Math.sin(Math.PI*u)*(.1*d+1)*5*(1+.9*fl);cx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}
 cx.strokeStyle='#ffd400';cx.lineWidth=2;cx.beginPath();cx.ellipse(lx,ly,catchR()*PPY,catchR()*UNIT,0,0,6.283);cx.stroke();
 let best=null,bd=8;G.recs.forEach((r,i)=>{const k=dst(r,L);if(k<bd){bd=k;best=i}});
 if(best!==null){const r=G.recs[best],g=predictRec(r,d/airSpd(L.x));cx.strokeStyle=RCG[best];cx.lineWidth=2;cx.beginPath();cx.arc(sx(g.x),sy(g.y)-3,5,0,6.283);cx.stroke()}}
/* v2.34: QB box white (as before), RB box yellow #ffd400 drawn solid (3.58:1 on the lighter turf stripe, 3.01:1 would be the margin at .85), each with its word in its own color */
/* v3.69 TAP THE GAP: the markers (drawing only; the gaps are pc.js runGaps). Only my offense, before the snap: not DEFENSE ONLY, not the online live view. */
const gapDX=g=>G.los+(gapInside()&&!g.flip&&g.x!=null&&G.rn&&G.rn.k!=='wing'?(g.i%2?-.9:.9):0);   /* v4.29: the tighter line puts the 4 inside gaps 1.75 yd apart, so they stagger a little up and back */   /* the markers sit on the line of scrimmage, between the offensive and defensive linemen (the hole itself is a yard further); drawn at the body height */
const gapShow=()=>!!(G&&G.mode==='presnap'&&G.rn&&!G.dfo&&!(typeof LV!=='undefined'&&LV.on&&LV.g)&&runGaps().length);
function drawGaps(){
 if(!gapShow())return;const gs=runGaps(),inside=gapInside();let sp=1e9;for(let i=1;i<gs.length;i++)sp=Math.min(sp,Math.hypot(sx(gapDX(gs[i]))-sx(gapDX(gs[i-1])),sy(gs[i].y)-sy(gs[i-1].y)));const r=Math.max(3,Math.min(rsz(4,8),sp/2-1));
 for(const g of gs){const x=Math.round(sx(gapDX(g))),y=Math.round(sy(g.y))-6,on=inside&&G.rn.g===g.i;
  cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);
  if(on){cx.fillStyle='#ffd400';cx.fill();cx.strokeStyle='rgba(11,15,26,.9)';cx.lineWidth=1.5;cx.stroke()}
  else{cx.strokeStyle='rgba(11,15,26,.6)';cx.lineWidth=3.5;cx.stroke();cx.strokeStyle='#ffd400';cx.lineWidth=1.5;cx.stroke()}}}
function gapAt(px,py){if(!gapShow())return null;const lim=24/cssK();let b=null,bd=lim;for(const g of runGaps()){const d=Math.hypot(sx(gapDX(g))-px,sy(g.y)-6-py);if(d<=bd){bd=d;b=g}}return b}
/* v3.79 READING THE RUN (tips, they fade): before a run with gap markers, the box count behind the line, and the tendency line when my last 2 runs went the same way. Never in DEFENSE ONLY (gapShow), on the online defense phone (gapShow) or during the guided drive. */
function drawRunRead(){if(!gapShow()||G.tut)return;
 const b=rbBox(G.defs,G.los,G.qb.y,FLIP,RBK.box,RBK.wide),sz=rsz(5,9),bs=hnStrN('box',6,10),x=sx(G.los-8),y0=sy(G.qb.y);
 const cs=[[x,y0-24,'center'],[x,y0+30,'center'],[x,y0+50,'center'],[x,y0-44,'center']];
 if(bs>0&&(hnText('BOX '+b.n+' \u00b7 LEFT '+b.l+' | RIGHT '+b.r,sz,'#ffd400',bs,cs)||hnText('BOX '+b.n+' \u00b7 '+b.l+'|'+b.r,sz,'#ffd400',bs,cs)))HNB.box=true;
 const sd=rsdSide(PC.rsd,FLIP),ts=hnStrN('tend',4,8);
 if(sd&&ts>0&&(hnText("THEY'VE SEEN 2 RUNS "+sd+': WATCH FOR A SLANT',sz,'#fff',ts,cs)||hnText('2 RUNS '+sd+': SLANT?',sz,'#fff',ts,cs)))HNB.tend=true}
function drawSnapHints(){
 drawGaps();try{drawRunRead()}catch(e){}
 const pu=1+Math.sin(G.t*6)*.15,ps=hnStr('pre'),d=FLIP?1:-1; /* v1.79: the boxes always pulse; the PASS and RUN words fade with the pre-snap tip and never sit on another player or the ball */
 for(const[e,l,bc,ba]of G.rn?[[(G.rn.c<0?G.qb:G.recs[G.rn.c]),'RUN','#ffd400',1]]:rbBack()?[[G.qb,'PASS','#fff',.85],[G.recs[3],'RUN','#ffd400',1]]:[[G.qb,'PASS','#fff',.85]]){   /* v3.62: no RUN box for a wide RB */   /* v3.20: a RUN play shows only the RUN box, on its carrier */const x=Math.round(sx(e.x)),y=Math.round(sy(e.y));
  cx.strokeStyle=bc;cx.lineWidth=1.5;cx.globalAlpha=ba;cx.strokeRect(x-11*pu,y-26*pu,22*pu,31*pu);cx.globalAlpha=1;hnText(l,rsz(6,11),bc,ps,[[x,y+14,'center'],[x+d*14,y+2,d>0?'left':'right'],[x-d*14,y+2,d>0?'right':'left']],e)}}
function drawScene(){
 if(typeof PGS!=='undefined'&&PGS.on){const lay=figBegin();if(lay)cx=TX;pgsScene();return}   /* v4.29: the pregame show is drawn with the real players (amb.js) */
 const mc=G.dfo?G.oc:myC(),oc=G.dfo?myC():G.oc,p=G.play; /* v2.58: DEFENSE ONLY: the ball is the opponent's, the defense wears my colors */
 const all=[];
 for(const e of G.ol)all.push([e,mc.c,mc.d]);all.push([G.qb,mc.c,mc.d]);
 const air=p&&(p.phase==='back'||p.phase==='air');
 const showN=!G.dfo&&(air||G.mode==='presnap');
 G.recs.forEach((r,i)=>{const o={};if(showN){o.n=r.n;o.nc=RCG[i]}
  if(air&&!G.dfo){let dd=99;for(const d of G.defs)dd=Math.min(dd,dst(d,r));o.ring=dd>3?'#4ee08a':dd>1.8?'#ffd400':'#ff6b6b'}
  if(p&&p.runner===r&&p.phase==='run')o.ring='#fff';all.push([r,mc.c,mc.d,o])});
 for(const d of G.defs)all.push([d,oc.c,oc.d,p&&p.ret&&p.ret.car===d&&p.phase==='ret'?{ring:'#ff6b6b'}:undefined]);
 all.sort((a,b)=>(a[0].y+(a[0].fall!=null?.6:0))-(b[0].y+(b[0].fall!=null?.6:0))); /* v1.60: the tackled player is drawn on top of his tacklers */
 if(G.lvPre&&G.dfOv)drawDefOv(); /* t3: the defense phone's own call, pre-snap */
 if(G.dfo){}else if(G.mode==='presnap'){if(cdSrc()!=='RND')drawRoutes(.85,false,true)}else if(p&&p.phase==='back')drawRoutes(.85,true);else if(p&&p.phase==='air')drawRoutes(.35,true);   /* v4.28: .5/.6/.25 -> .85/.85/.35 (owner: a little brighter) */ /* v2.58: a defense does not see the offense's routes */
 /* v2.18: three layers. The field and the routes are on #c (low resolution, as before); the players, the ball and the aim marks go on the figure layer #cfg (screen resolution); rings, numbers, bars, hints and every banner go on the top layer #ctp, so a banner still dims the players. cx points at the top layer from here until render() puts it back. */
 const low=cx,lay=figBegin();
 if(lay)cx=TX;
 try{
  for(const a of all)drawP(a[0],a[1],a[2],a[3]);
  if(p&&p.phase==='back'){const q=G.qb,x=sx(q.x),y=sy(q.y)-33;cx.fillStyle='#000';cx.fillRect(x-12,y,24,4);cx.fillStyle=p.k>.7?'#ff4040':'#ffd400';cx.fillRect(x-11,y+1,22*p.k,2)}
  if(lay){drawBall(curBall());cx=FX;figUnits();try{drawAim()}finally{cx=TX;FX.setTransform(1,0,0,1,0,0)}}else{cx=low;drawAim();cx=low}
  if(G.mode==='live'&&p&&p.opt&&!p.opt.done){try{optDrawMesh()}catch(e){}}
  if(G.mode==='presnap'&&!G.dfo)drawSnapHints()
 }catch(err){cx=low;if(lay)TX.restore();throw err}}
let OVR=0;
function drawOverlay(){
 HNX=[];OVR=0;try{recDraw()}catch(e){}
 if(G.mode==='kickoff'){cx.fillStyle='rgba(6,10,20,.85)';cx.fillRect(0,110,W,100);txt('KICKOFF',W/2,150,16,'#ffd400','center');txt('Kick deep = their ball at the 25   -   onside = one chance at your 46',W/2,180,7,'#b8c4dc','center')}
 if(G.mode==='patchoice'&&!GPL.on){cx.fillStyle='rgba(6,10,20,.85)';cx.fillRect(0,110,W,100);txt('Extra point or two?',W/2,150,16,'#ffd400','center');txt('Kick = +1 (you aim the kick)   -   go for 2 = one play from the 2',W/2,180,7,'#b8c4dc','center')}   /* v4.40 (#98 5): not while the PLAYS sheet asks the same question */
 const p=G.play;let h='',hs=0;const yb=GMD?FB-6-GI.b:FB-6;let ys=GMD?[yb,FT+22]:[FB+16,FB-6,FT+22]; /* v1.79: every field tip fades with use (see hp.js) and picks a line that is clear of the QB, the receivers and the ball */
 if(G.dfo){if(G.mode==='presnap'){h=['Tap a defender to steer him. Hold a finger down to run him.','TAP A DEFENDER TO STEER HIM'];hs=1;ys=[yb,FT+22]}}
 else if(G.mode==='presnap'){ys=[yb,FT+22];if(G.down===4){h=['4th down: punt or kick in PLAYS, or go for it','4th down: see PLAYS, or go for it'];hs=hnStr('fourth')}else if(G.rn){h=gapShow()?['Tap a gap to pick the hole, then the run box.','Pick a gap, then run.']:['Tap the run box to run the play.','Tap the run box.'];hs=hnStr('pre')}   /* v3.69 */else if(!rbBack()){h=['Drag the QB back to pass. The numbers are your receivers: tap one to throw to him'+(keyOn()?' (OR PRESS 1-5).':'.'),'Drag QB = pass. Tap a number = throw.'];hs=hnStr('pre')}else{h=['Drag the QB back to pass. Tap the RB to run.','Drag QB = pass. Tap RB = run.'];hs=hnStr('pre')}}
 /* v2.34: no tip is drawn from the snap until the next pre-snap (the aim and steer tips of v1.79 are gone; the pre-snap tip says how); HNL and the counters in hp.js stay as they were */
 try{if(G.mode==='presnap'&&!G.dfo&&G.tlD&&styCur()==='casual'&&!(typeof gpKick==='function'&&gpKick())){const d=G.tlD;txt('!',sx(d.x),sy(d.y)-16,12,'#ff8a3d','center')}}catch(e){}   /* v4.12: CASUAL only: a ! over the defender showing blitz (tl.js) */
 try{if(G.mode==='presnap'&&!G.dfo&&G.chD&&styCur()==='casual'){const K=G.chk==='S'?'pixelPigskin.chtip':G.chk==='L'?'pixelPigskin.chtipl':'pixelPigskin.chtipc';for(const d of G.chLB||[G.chD])txt('!',sx(d.x),sy(d.y)-16,12,'#ffd400','center');
    if(G.chTp||lsGet(K)!=='1'){if(!G.chTp){G.chTp=1;lsSet(K,'1')}h=G.chk==='S'?'Safety cheating up: take a shot deep.':G.chk==='L'?'Linebackers crowding the line: try play-action.':'Corner cheating inside: throw outside or go deep on him.'}}}catch(e){}   /* v4.02: CASUAL only: a ! over the cheater and a one-time tip for each kind */
 if(typeof roField==='function')roField();
 if(typeof orsDraw==='function')orsDraw();if(typeof mqDraw==='function')mqDraw();   /* v4.45: the TIP line (mq.js) */   /* v4.09: the one-time HOT tip */   /* v4.04: CASUAL: the read order over the receivers, fading after a second */
 if(TUT.on&&tuWait())h='';   /* v3.40: a guided step shows its own line in the tip's place */
 if(h&&!G.lv){const A=GMD?hintArea():{c:W/2,w:W},z=rsz(7,11);let t=h[0];if(t.length*z>A.w)t=h[1]; /* v2.46: at least 11 CSS px tall on a dark strip; when the room is narrow the SHORTER words are used, not a smaller size */
  hnText(t,t.length*z>A.w?Math.max(6,Math.floor(A.w/t.length)):z,'#fff',hs,ys.map(y=>[A.c,y,'center']))}
 /* v2.56: THEY NOTICE HOW YOU PLAY: one line when the lean is strong (df.js memLean). Drawn after the how-to tip (the tip keeps its line, the hint takes the other free one), at full strength; gone at the snap; never online */
 hsStrip();   /* v4.40 (bulletin #97): THEY'RE EXPECTING and THEIR LAST CALL are DOM lines in their own strip under the scoreboard (hsStrip), no longer drawn on the field */
 try{MQ.bnY=-1}catch(e){}   /* v4.45: where a banner ends (mq.js mqCovered); -1 = it covers the field */
 if(G.mode==='banner'&&G.bn&&G.bn.dl&&!(G.bn.pre>0))bnRecap(G.bn);
 else if(G.mode==='banner'&&G.bn&&G.bn.tc&&!(G.bn.pre>0)){const b=G.bn,z1=rsz(8,11),z0=Math.min(rsz(12,15),Math.floor((W-16)/Math.max(1,b.t.length))),bh=z0+z1+16,y0=FT+4,off=RM()?0:-Math.round((1-Math.min(1,b.a/.15))*(bh+y0)); /* v2.49: a title card is a short band in the top third of the field (never over the line of scrimmage), its second line at least 11 CSS px, and it slides in from the top in about 150 ms (none with reduced motion) */
  cx.fillStyle='rgba(6,10,20,.82)';cx.fillRect(0,y0+off,W,bh);try{MQ.bnY=y0+off+bh+10}catch(e){}txt(b.t,W/2,y0+off+z0+6,z0,b.col||'#fff','center');if(b.sub)txt(String(b.sub).split('\n')[0],W/2,y0+off+z0+z1+11,z1,'#b8c4dc','center')}
 else if(G.mode==='banner'&&G.bn&&!(G.bn.pre>0)){const b=G.bn;cx.fillStyle='rgba(6,10,20,.82)';cx.fillRect(0,130,W,90);txt(b.t,W/2,170,b.t.length>22?13:18,b.col||'#fff','center');if(b.sub){const ls=String(b.sub).split('\n');if(ls.length>1){txt(ls[0],W/2,196,8,'#b8c4dc','center');txt(ls[1],W/2,211,8,'#ffd400','center')}else txt(b.sub,W/2,200,8,'#b8c4dc','center')}}
 for(const f of fx){const fy=sy(f.y)-f.life*14+(f.dy||0);if(typeof mqCovered==='function'&&mqCovered(fy))continue;txt(f.t,sx(f.x),fy,8,f.c,'center')}   /* v4.45: CALLOUTs keep their row and are never drawn under a banner (mq.js) */
 if(G.dfo)dfoDraw()}
/* v1.98 PLAY RECAP: a banner with detail lines. Title and usual sub line(s) as before, then up to three detail lines in the same pixel font. The font is exactly 1 em wide, so a line is
   s.length*size px: if a line is wider than the screen, words are shortened first (BN_AB), then the font drops to 7 and 6. Nothing is drawn over the field's top bar. */
const BN_AB=[[' IN THE AIR',' AIR'],[' AFTER CATCH',' YAC'],['TACKLED BY','TKL BY'],['SHOWED','SHOW'],[' - ',' ']];
function bnFit(s){let z=8;const mw=W-14;if(s.length*z>mw){for(const a of BN_AB){s=s.split(a[0]).join(a[1]);if(s.length*z<=mw)break}}
 while(s.length*z>mw&&z>5)z--;return[s,z]}
function bnRecap(b){
 const ls=b.sub?String(b.sub).split('\n'):[],d=b.dl;
 const items=[];let y=40;
 for(let i=0;i<ls.length;i++){y+=i?14:24;items.push([ls[i],y,i?'#ffd400':'#b8c4dc'])}
 y+=ls.length?8:0;
 for(let i=0;i<d.length;i++){y+=i?13:14;items.push([d[i],y,i===0?(/\(SHOW/.test(d[i])?'#ff9f43':'#ffd400'):'#e8eefc'])}
 const hh=y+12,top=Math.round(184-hh/2);
 cx.fillStyle='rgba(6,10,20,.88)';cx.fillRect(0,top,W,hh);
 txt(b.t,W/2,top+(b.t.length>22?32:36),b.t.length>22?13:18,b.col||'#fff','center');
 for(const it of items){const f=bnFit(it[0]);txt(f[0],W/2,top+it[1],f[1],it[2],'center')}}
/* v1.60: the field goal unit as seen from behind the kicker: our line from the back, their rush from the front */
function kickFig(u,x,yf,s,back){
 const R=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(Math.round(x+(a-4.5)*s),Math.round(yf-(13-b)*s),Math.ceil(w*s),Math.ceil(h*s))};
 const jm=u.jersey.main,hs=u.helmet.shell,sk='#c99a72';
 R(1,12,3,1,u.shoes);R(5,12,3,1,u.shoes);R(1,9,3,3,u.pants.main);R(5,9,3,3,u.pants.main);R(1,9,1,3,u.pants.stripe);R(7,9,1,3,u.pants.stripe); /* v1.93: longer pants with a stripe down the outside of each leg */
 R(1,6,7,3,jm);R(0,5,9,2,jm);R(0,6,1,1,u.jersey.trim);R(8,6,1,1,u.jersey.trim);
 if(back){R(3,7,3,2,u.jersey.number);R(2,0,5,4,hs);R(4,0,1,3,u.helmet.stripe);R(3,4,3,1,sk)}
 else{R(2,0,5,4,hs);R(3,2,3,1,sk);R(2,3,5,1,u.helmet.mask);R(3,4,3,1,sk);R(3,7,3,1,u.jersey.trim)}}
/* v2.39: the kick screen's two lines are the new front figure (the other team's rush, seen from the front) and its back view (our line, seen from behind), drawn sharp on the figure layer at the same size and place as the old pixel figures (13 units x s tall; feet at yf). Without a figure layer the old pixel figures are drawn. */
function drawKickLine(cxm){
 const me=uniOf('me'),op=uniOf('opp');
 if(FX&&TX&&FIG.R){
  const kk=cv.height/310,R=FIG.R;FX.setTransform(1,0,0,1,0,0);
  const row=(u,n,x0,dx,yf,s,back,t0)=>{const ppu=R*kk*13*s/17.2;
   for(let i=0;i<n;i++){const b=figFront(u,(i+t0)%3,'stand',0,back,ppu),X=Math.round((x0+i*dx)*kk*R),Y=Math.round((yf-50)*kk*R);
    FX.fillStyle='rgba(0,0,0,.28)';FX.beginPath();FX.ellipse(X,Y+.2*b.ay/FRB.AY,4.2*b.ay/FRB.AY,1.0*b.ay/FRB.AY,0,0,7);FX.fill();
    FX.drawImage(b.c,Math.round(X-b.ax),Math.round(Y-b.ay))}};
  row(op,8,cxm-3.5*30,30,226,2.4,false,1);row(me,9,cxm-4*28,28,272,2.9,true,0);
  FIG.dirty=true;return true}
 for(let i=0;i<8;i++)kickFig(op,cxm+(i-3.5)*30,226,2.4,false);
 for(let i=0;i<9;i++)kickFig(me,cxm+(i-4)*28,272,2.9,true);
 return false}
function drawKickAim(){
 const a=G.ka,cxm=W/2,hor=140,bx=cxm,by=292;
 cx.fillStyle='#1c2c4d';cx.fillRect(0,50,W,40);cx.fillStyle='#2a4573';cx.fillRect(0,90,W,hor-90);
 for(let x=0;x<W;x+=6){const h=(Math.imul(x/6|0,2654435761)>>>0)%97;if(h<55){cx.fillStyle=h%3?'#3a5486':COLORS[h%8].c;cx.fillRect(x,hor-8+(h%6),3,3)}}
 cx.fillStyle='#1f5a24';cx.fillRect(0,hor,W,H-hor);
 cx.fillStyle='#2e7d32';cx.beginPath();cx.moveTo(cxm-130,hor);cx.lineTo(cxm+130,hor);cx.lineTo(cxm+620,H);cx.lineTo(cxm-620,H);cx.closePath();cx.fill();
 cx.fillStyle='rgba(255,255,255,.35)';
 for(let i=1;i<=7;i++){const u=i/7,y=hor+u*u*(H-hor),hw=130+u*u*490;cx.fillRect(cxm-hw,y,hw*2,1+Math.floor(u*2))}
 const wpx=clamp(300-a.dist*3.6,70,220),barY=hor-8,upTop=barY-wpx*.4,pu=wpx/7;
 const figOn=drawKickLine(cxm),kk=cv.height/310,dc=figOn?(TX.setTransform(kk,0,0,kk,0,-50*kk),TX):cx; /* v2.39: the trajectory dots go on the top layer so the figures do not cover them */
 cx.fillStyle='#ffd400';cx.fillRect(cxm-wpx/2,barY,wpx,3);cx.fillRect(cxm-wpx/2-1,upTop,3,barY-upTop);cx.fillRect(cxm+wpx/2-1,upTop,3,barY-upTop);cx.fillRect(cxm-1,barY,3,hor+6-barY);
 const wd=a.wind,wl=Math.abs(wd)*7;
 {const al=a.al||0,tot=Math.round(Math.hypot(wd,al)*1.5);const wt=tot?'WIND '+tot+' MPH'+(Math.abs(al)>=Math.abs(wd)&&al?(al>0?' AT YOUR BACK':' IN YOUR FACE'):''):'NO WIND',wz=rsz(8,11,kk);cx.font=wz+'px "Press Start 2P",monospace';const ww=cx.measureText(wt).width;rtx(wt,Math.min(W-110,W-10-ww/2),70,8,11,'#fff','center',kk)}   /* v4.40 (#98 3): the wind line never runs off the right edge */   /* v3.60: ONE wind line, from the same two numbers (the arrow shows the crosswind) */
 if(wd){const dir=wd>0?1:-1,x0=W-110-dir*wl/2;cx.fillStyle='#4ea3ff';cx.fillRect(Math.min(x0,x0+dir*wl),82,wl,3);cx.beginPath();cx.moveTo(x0+dir*wl+dir*6,83.5);cx.lineTo(x0+dir*wl,79);cx.lineTo(x0+dir*wl,88);cx.closePath();cx.fill()}
 const ka=ctrl.kaim;let dx=0,dy=0;if(ka){dx=(ka.cx-ka.px)*KN();dy=Math.max(0,ka.cy-ka.py)*KN()}
 const power=clamp(dy/140,0,1),aimOff=clamp(-dx/100,-1,1)*10,tx=cxm+aimOff*pu;
 if(ka&&dy>4){
  cx.strokeStyle='rgba(255,255,255,.5)';cx.lineWidth=2;cx.beginPath();cx.moveTo(bx,by);cx.lineTo(bx+dx*.6,by+dy*.6);cx.stroke();
  dc.fillStyle='#fff';const reachU=Math.min(1,power*a.maxR/a.dist);
  for(let i=1;i<=20;i++){const u=i/20*reachU,x=bx+(tx-bx)*u,y=by+(barY-by)*u-Math.sin(Math.PI*u)*50;dc.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}
  cx.strokeStyle='#ffd400';cx.lineWidth=2;cx.beginPath();cx.moveTo(tx-7,barY);cx.lineTo(tx+7,barY);cx.moveTo(tx,barY-7);cx.lineTo(tx,barY+7);cx.stroke()}
 cx.fillStyle='#8a4b1f';cx.fillRect(bx-5,by-4,11,8);cx.fillStyle='#fff';cx.fillRect(bx-1,by-2,2,3);
 cx.fillStyle='#000';cx.fillRect(22,90,18,214);cx.fillStyle='#223';cx.fillRect(24,92,14,210);
 cx.fillStyle=power>=a.dist/a.maxR?'#4ee08a':'#ffd400';cx.fillRect(24,302-power*210,14,power*210);
 const pn=Math.min(1,a.dist/a.maxR);cx.fillStyle='#4ee08a';cx.fillRect(18,302-pn*210-1,26,3);
 {const T=kRushT(a),f=Math.min(1,(a.rt||0)/T),full=f>=1; /* v3.28: the RUSH meter, same pixel style, next to POWER */
  cx.fillStyle='#000';cx.fillRect(48,90,14,214);cx.fillStyle='#223';cx.fillRect(50,92,10,210);cx.fillStyle=full?'#ff4d4d':'#4ea3ff';cx.fillRect(50,302-f*210,10,f*210);txt('RUSH',55,84,6,full?'#ff6b6b':'#fff','center')}
 txt('POWER',31,84,6,'#fff','center');
 rtx((a.type==='xp'?'EXTRA POINT':'FIELD GOAL')+' - '+Math.round(a.dist)+' YD',W/2,76,10,11,'#ffd400','center',kk);
 if(a.dist>a.maxR)rtx('Out of range for your kicker!',W/2,100,7,11,'#ff6b6b','center',kk);
 if(!(TUT.on&&G.tut)){rtx('Pull down from anywhere. Pull farther for more power.',W/2,FB-2,7,11,'#fff','center',kk);rtx('Straight down aims straight; wind pushes the ball.',W/2,FB+14,7,11,'#b8c4dc','center',kk);rtx('Green line = minimum. Let go to kick.',W/2,FB+30,7,11,'#fff','center',kk)}   /* v3.72: power and aim in plain words */}   /* v3.46: one kick instruction during the guided drive */
const RBL={ok:false,w:0,h:0}; /* v2.73: the blank (no game) picture is already on the canvas */
/* v3.49 HIGHLIGHTS: during a replay the field is drawn from a copy of G made from the saved frame (hl.js hlG); the live G and the camera are put back after the draw */
function render(){if(HL.rp&&G&&!DS.on&&!PS.on){const g0=G,c0=cam.x,r=HL.rp;try{G=hlG();cam.x=r.cam;render0();if(!r.pz)r.pz={z:1,fx:50,fy:20};const now=performance.now(),dt=r.pzt?Math.min(.1,(now-r.pzt)/1000):0;r.pzt=now;pcEase(r.pz,pcTarget(G),dt);pcApply(r.pz.z,r.pz.fx,r.pz.fy+(r.pz.ly||0))}catch(e){HL.err=String(e&&e.stack||e)}finally{G=g0;cam.x=c0}return}render0();try{pcApply(cam.z,cam.fx,cam.fy+(cam.ly||0))}catch(e){}}   /* v4.15: PLAY CAM zoom on the canvases, replays included (pcam.js) */
function render0(){
 cx=LOWX;
 if(PS.on){if(!G||G!==PS.g||!GMD||G.mode!=='park')parkEnd(false);else{let ok=true;try{parkShot()}catch(e){ok=false;PS.err=e;console.error(e);parkEnd(true)}if(ok)return}} /* v2.20: the park shot draws itself on #cbg and nothing else; leaving the game or an error ends it */
 const BQV=typeof bqOn==='function'&&bqOn();   /* v4.24: the behind-the-QB camera (bq.js) */
 wxTint();try{ambParkPre()}catch(e){}parkDraw(!!(GMD&&!DS.on&&G&&!(G.mode==='kickaim'&&G.ka)&&!BQV));try{ambParkPost()}catch(e){} /* v4.22: towers and tablet sticks on the park (amb.js). v2.19: the park behind the field (the picture is made lazily at the first game frame) */
 if(DS.on){RBL.ok=false;figClear();drawDesigner();return}
 if(!G){figClear();if(!(RBL.ok&&RBL.w===cv.width&&RBL.h===cv.height)){cx.fillStyle='#101820';cx.fillRect(0,0,cv.width,cv.height);RBL.ok=true;RBL.w=cv.width;RBL.h=cv.height}return} /* v2.73: with no game the blank is painted once, not 60 times a second: a canvas that changes every frame kept the whole phone producing a full frame on every menu screen (HOME, hub, settings) */
 RBL.ok=false;
 if(G.mode==='kickaim'&&G.ka)figClear();
 if(G.mode==='kickaim'&&G.ka){ /* v2.06: the kick screen keeps its 640x360 art: its bottom 310 rows (the old HUD strip is gone) are scaled to the canvas height, and the sky and grass are drawn wider when the screen is wider */
  const k=cv.height/310,w0=W,h0=H;cx.save();cx.scale(k,k);cx.translate(0,-50);W=cv.width/k;H=cv.height/k+50;
  try{cx.fillStyle='#101820';cx.fillRect(0,50,W,H-50);drawKickAim()}finally{W=w0;H=h0;cx.restore()}return}
 if(BQV){const lo=LOWX;cx=lo;try{bqRender(lo)}finally{cx=lo;if(FX&&FIG.dirty)TX.restore()}return}
 const lo=LOWX;cx=lo;lo.save();lo.translate(0,-(FT-HR)); /* v2.10: HR extra rows above the band show the heads at the top sideline. v2.06: all the field drawing keeps its field coordinates (FT..FB); the canvas shows just that band */
 try{drawField();try{ambField()}catch(e){}rainDraw();try{snowDraw()}catch(e){}drawScene();drawOverlay()}finally{cx=lo;lo.restore();if(FX&&FIG.dirty)TX.restore()}}

/* ---------- loop ---------- */
/* v1.82: the live-play speed is read every frame from the chosen step (hp.js: gameSpeed()); SLOW = .61 is the default and the old constant */
function camTarget(){
 {const pc=typeof pgsCam==='function'?pgsCam():null;if(pc!=null)return clamp(pc,-10,110-VW)}   /* v4.29: the pregame show looks at midfield */
 const p=G.play;let f=G.los+9;
 if(LV.on&&LV.f!=null)f=LV.f; /* v2.12: the live view follows the streamed ball */
 else if(G.mode==='kick')f=G.bp.x+6;
 else if(p){if(p.runner&&p.phase!=='back')f=p.runner.x+9;else if(p.phase==='air'&&p.ball)f=p.ball.x+6;else if(p.phase==='back'||p.phase==='jet')f=G.qb.x+16;else if(p.phase==='ret'&&p.ret)f=p.ret.car.x-5;else if(p.phase==='done')f=G.bp.x+(p.ret?-5:8)}
 return clamp(f-9-camBehind(),-10,110-VW)}
/* v2.07: yards of field kept BEHIND the line of scrimmage (the offense's side): the old VW/2-9, but at least 15, and no more than leaves 35 ahead (the two only fit exactly at 50 yards wide) */
function camBehind(){return clamp(VW/2-9,15,Math.max(15,VW-35))}
function update(dt){   /* v3.90 REFACTOR stage 1: the frame's step = what watches the state as the frame starts (presentation), the game step (eng.js gameStep), then the camera and effects */
 if(!G)return;
 if(LV.on)lvStep();if(REC.cur){try{recTick()}catch(e){}}if(HL.cur){try{hlTick()}catch(e){}}if(G.mode==='live')USG.live+=dt;   /* watchers of the frame-start state: online watching, the recorder, highlights, usage */
 if(OL.on)lkPreTick(dt); /* t2: the offense's pre-snap stream (4 a second, at once when the formation changes) */
 gameStep(dt);if(!G)return;
 for(const f of fx)f.life-=dt;fx=fx.filter(f=>f.life>0);try{mqTick()}catch(e){}
 cam.x+=(camTarget()-cam.x)*Math.min(1,dt*5);try{pcStep(dt)}catch(e){}}   /* v4.15: PLAY CAM (pcam.js) */
let last=0;
/* v2.73 PERF: how fast the game really runs on this phone. Frames of a game on the screen are timed (real time between frames, from requestAnimationFrame). If 15% of the last 120 frames took more than 25 ms the figure layer steps down to 3/4 of its resolution (at most 3 times a game session, never below 1.5 device pixels per game unit): fit() rebuilds it, the field and the figures look a little softer, play gets lighter. The numbers are in the REPORT (FRAMES IN GAME, FIGURE DETAIL). */
const PERF={n:0,sum:0,max:0,s25:0,s50:0,w:0,ws:0,settle:0,t:0};
function perfTick(ms){
 if(!(ms>0)||ms>250)return;   /* the first frame, a switched tab or a pause: not a speed measurement */
 if(PERF.settle>0){PERF.settle--;return}
 PERF.n++;PERF.sum+=ms;if(ms>PERF.max)PERF.max=ms;if(ms>25)PERF.s25++;if(ms>50)PERF.s50++;PERF.w++;if(ms>25)PERF.ws++;
 if(PERF.w>=120){const bad=PERF.ws/PERF.w>=.15;PERF.w=0;PERF.ws=0;
  if(bad&&FIG.down<3&&FIG.R>1.55&&GMD){FIG.cap=Math.max(1.5,FIG.R*.75);FIG.down++;PERF.settle=40;try{fit()}catch(e){}}}}
let FRGM=true;
let FRERR=0;const FRERR_MAX=30;
function frame(ts){const raw=ts-PERF.t;PERF.t=ts;if(G&&GMD&&!TURN.on&&!document.hidden&&!gpFrozen())perfTick(raw);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;const fz=TURN.on||gpFrozen(),hs=sndHsOn();ANIM_DT=fz||hs?0:dt;try{hitShake(dt);if(!fz&&!hs)update(dt);if(!fz&&GMD)try{sndTick(dt)}catch(e){}   /* v4.18: the hit-stop holds the frame; the crowd follows the game (snd.js) */
 try{tutTick()}catch(e){}if(LV.on&&LV.g)lvDraw();else if(GMD||DS.on||!G||FRGM){render();ghUpdate()}FRGM=GMD||DS.on;/* v2.76: the first frame after leaving the game screen is still drawn (the park shot and sprite clean-up run in render()); then a menu screen is up and the old game is still in memory: it is not drawn under the menus (it cost 1.9 ms a frame at 4x for nothing). fit() sets GMD again when a game screen opens, so the next frame draws it */FRERR=0}catch(e){console.error(e);const l=errLoc(e);errPush(e&&e.message,l[0],l[1],true);if(++FRERR>=FRERR_MAX)crFatal(e&&e.message)}requestAnimationFrame(frame)}   /* v4.11: a frame that keeps failing shows the crash screen (pres.js) */

/* ---------- input ---------- */
/* ---------- rotation (v1.58): on a touch screen held upright the whole game (#wrap) is turned 90 degrees with CSS ----------
   ROT: 0 = none, 1 = rotate(90deg), -1 = rotate(-90deg). Every pointer position goes through pt(), which undoes the rotation. */
let ROT=0;
const ROTKEY='pixelPigskin.rot';
function coarse(){try{return matchMedia('(pointer: coarse)').matches}catch(e){return false}}
function rotPref(){try{return localStorage.getItem(ROTKEY)==='-1'?-1:1}catch(e){return 1}}
function setRotPref(v){try{localStorage.setItem(ROTKEY,v===-1?'-1':'1')}catch(e){}fit();renderHome()}
/* v2.06: pt() gives the pointer in DRAWING coordinates. The canvas is cv.width x cv.height (it follows the screen); on the game screen the drawing is shifted by FT, and the kick screen is drawn scaled (k) and shifted by 50 (see render()). */
let GMD=false; /* the game screen is up (not a menu, not the designer): set by fit() */
function ptc(x,y){if(!GMD)return{x,y};
 if(G&&G.mode==='kickaim'&&G.ka){const k=cv.height/310;return{x:x/k,y:y/k+50}}
 if(typeof bqOn==='function'&&bqOn())return bqMap(x,y);   /* v4.24: behind the QB, the touch goes through the camera (bq.js) */
 return{x,y:y+FT-HR}}
function pt(e){const r=cv.getBoundingClientRect(),CW=cv.width,CH=cv.height;
 if(ROT===1)return ptc((e.clientY-r.top)/r.height*CW,(r.left+r.width-e.clientX)/r.width*CH);
 if(ROT===-1)return ptc((r.top+r.height-e.clientY)/r.height*CW,(e.clientX-r.left)/r.width*CH);
 return ptc((e.clientX-r.left)*CW/r.width,(e.clientY-r.top)*CH/r.height)}
cv.addEventListener('pointerdown',e=>{
 if(DS.on){dsDown(e);return}
 if(REC.cur){try{recTap(e)}catch(_){}}
 if(G&&G.dfo&&(G.mode==='presnap'||G.mode==='live')){dfoPtr(e,0);return} /* v2.58: DEFENSE ONLY (TEST): a tap picks the defender, a finger steers him */
 if(G&&G.tdP&&G.mode==='banner'&&G.bn&&G.bn.pre>0){G.bn.pre=0;return}   /* v4.16: a tap skips the touchdown push-in (cm.js) */
 if(G&&G.mode==='banner'&&G.bn&&G.bn.dl&&!(G.bn.pre>0)){INP.skip();return} /* v1.98: a tap skips a banner that carries recap lines */
 if(ctrl.aim&&G&&G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&e.pointerId!==ctrl.aim.id){if(!G.bullet)INP.bullet();return} /* v1.48: a second finger while aiming makes it a bullet */
 ctrl.down=true;
 if(G&&G.mode==='presnap'&&G.rn){const q0=pt(e),c=(G.rn.c<0?G.qb:G.recs[G.rn.c]);{const g=gapAt(q0.x,q0.y);if(g){INP.gap(g.i);return}}   /* v3.69: a gap tap never snaps */if(Math.hypot(sx(c.x)-q0.x,sy(c.y)-6-q0.y)<40)INP.snap('run');return}   /* v3.20: on a run play only the RUN box on the carrier snaps it */
 if(G&&G.mode==='presnap'){const q0=pt(e),dq=Math.hypot(sx(G.qb.x)-q0.x,sy(G.qb.y)-6-q0.y),rb=G.recs[3],bk=rbBack(),dr=bk?Math.hypot(sx(rb.x)-q0.x,sy(rb.y)-6-q0.y):99;   /* v3.62: a wide RB is a receiver like the others */
  let dm=99,hit=false;for(let i=0;i<G.recs.length;i++){if(i===3&&bk)continue;const d=Math.hypot(sx(G.recs[i].x)-q0.x,sy(G.recs[i].y)-6-q0.y);if(d<dm)dm=d}if(dm<40&&dm<Math.min(dq,dr)){let ri=-1,rd=99;for(let i=0;i<G.recs.length;i++){if(i===3&&bk)continue;const d=Math.hypot(sx(G.recs[i].x)-q0.x,sy(G.recs[i].y)-6-q0.y);if(d<rd){rd=d;ri=i}}INP.snapTo(ri);return} /* v2.46: a tap on a receiver snaps a pass; v3.46: and throws to him as soon as the QB can */
  if(Math.min(dq,dr)<40){if(dq<=dr){INP.snap('pass');if(G.mode==='live'){ctrl.aim={id:e.pointerId,px:q0.x,py:q0.y,cx:q0.x,cy:q0.y};try{cv.setPointerCapture(e.pointerId)}catch(_){}}}else INP.snap('run')}return}
 if(G&&G.mode==='kickaim'){const q0=pt(e);ctrl.kaim={px:q0.x,py:q0.y,cx:q0.x,cy:q0.y};INP.kickAim();try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
 if(!G||G.mode!=='live')return;const p=G.play,q=pt(e);
 if(p&&p.opt&&!p.opt.done&&Math.hypot(q.x-sx(G.qb.x),q.y-(sy(G.qb.y)-6))<44){INP.keep();return}   /* v3.81 READ OPTION: a tap on the QB during the mesh keeps it */
 if(p.phase==='back'){
  if(Math.hypot(q.x-sx(G.qb.x),q.y-(sy(G.qb.y)-6))<70){ctrl.aim={id:e.pointerId,px:q.x,py:q.y,cx:q.x,cy:q.y};try{cv.setPointerCapture(e.pointerId)}catch(_){}}
  else{let best=null,bd=40;for(const r of G.recs){const d=Math.hypot(sx(r.x)-q.x,sy(r.y)-q.y);if(d<bd){bd=d;best=r}}if(best)INP.throw(best);else INP.bullet()}} /* v1.48: tapping empty field while passing switches to a bullet */
 else if(p.phase==='run'){ctrl.ptr=true;ctrl.swp=1;ctrl.anchor=q.y;ctrl.sv=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.addEventListener('pointermove',e=>{if(DS.on){dsMove(e);return}if(G&&G.dfo){dfoPtr(e,1);return}if(ctrl.aim&&ctrl.aim.id!=null&&e.pointerId!==ctrl.aim.id)return;const q=pt(e);
 if(ctrl.kaim){let dx=q.x-ctrl.kaim.px,dy=q.y-ctrl.kaim.py;const F=kickFull();dx=clamp(dx,-F*100/140,F*100/140);dy=clamp(dy,0,F);ctrl.kaim.cx=ctrl.kaim.px+dx;ctrl.kaim.cy=ctrl.kaim.py+dy}
 else if(ctrl.aim){let dx=q.x-ctrl.aim.px,dy=q.y-ctrl.aim.py;const L=Math.hypot(dx,dy);if(L>140){dx*=140/L;dy*=140/L}ctrl.aim.cx=ctrl.aim.px+dx;ctrl.aim.cy=ctrl.aim.py+dy}
 else if(ctrl.down&&G&&G.mode==='live'&&G.play&&G.play.phase==='run'){
  if(!ctrl.ptr){ctrl.ptr=true;ctrl.swp=1;ctrl.anchor=q.y;ctrl.sv=0}
  /* swipe steering: how far the finger is above/below its anchor sets up/down speed; the anchor trails the finger so reversing is instant */
  const off=q.y-ctrl.anchor,M=8;
  if(off>M)ctrl.anchor=q.y-M;else if(off<-M)ctrl.anchor=q.y+M;
  const o2=q.y-ctrl.anchor;ctrl.sv=Math.abs(o2)<1?0:clamp(o2/3,-1,1)}});
const rel=e=>{if(DS.on){dsUp();return}if(G&&G.dfo){dfoPtr(e,2);return}if(e&&ctrl.aim&&ctrl.aim.id!=null&&e.pointerId!==ctrl.aim.id)return;ctrl.ptr=false;ctrl.swp=0;ctrl.down=false;ctrl.sv=0;
 if(ctrl.kaim&&G&&G.mode==='kickaim'){const k=ctrl.kaim,n=KN(),dx=(k.cx-k.px)*n,dy=(k.cy-k.py)*n;if(dy>=12)INP.kick(dx,dy);else ctrl.kaim=null}
const a=ctrl.aim;ctrl.aim=null;
 if(a&&G&&G.mode==='live'){const dx=a.cx-a.px,dy=a.cy-a.py;if(Math.hypot(dx,dy)>=cancelR()){const l=aimLanding(dx,dy);INP.throw(l.x,l.y)}else if(G.fake)INP.fake()}}; /* v3.28: a tap on the holder in a fake field goal runs with him */
addEventListener('pointerup',rel);addEventListener('pointercancel',()=>{if(G&&G.dfo)dfoPtr(null,2);ctrl.ptr=false;ctrl.swp=0;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null});
addEventListener('keydown',e=>{
 KEYUSED=true; /* v2.46 */
 if(DS.on){dsKey(e);return}
 if(DC.on){if(e.key==='Escape'){e.preventDefault();dcEsc()}return}
 if(GL.on){if(e.key==='Escape'){e.preventDefault();glEsc()}return}
 if(HP.on){if(e.key==='Escape'){e.preventDefault();hpClose()}return}
 if(XP.on){if(e.key==='Escape'){e.preventDefault();xpEsc()}return}
 if(PC.on){if(e.key==='Escape')closeCalls();return}
 if(GPZ.on){if(e.key==='Escape'){e.preventDefault();pzEsc()}return}
 if(GPL.on){if(e.key==='Escape'){e.preventDefault();gpClose()}return}
 if(e.key==='Escape'){e.preventDefault();pzOpen();return}
 if(G&&G.dfo)return; /* v2.58: no offense keys in DEFENSE ONLY */ /* v2.06: Escape opens the PAUSE sheet (v1.81: it used to open LEAVE THIS GAME? at a pre-snap) */
 if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return; /* v2.04: typing in a text field is never a game key (S and W were swallowed in team and league names; M and B flipped sound and bullet mode) */
 const k=e.key.toLowerCase();
 if(k==='arrowup'||k==='w'){ctrl.dir=-1;e.preventDefault()}
 else if(k==='arrowdown'||k==='s'){ctrl.dir=1;e.preventDefault()}
 else if(k===' '||k==='shift'){INP.juke();e.preventDefault()}
 else if(k==='m'){sndSet(muted);try{sndSync();crowdSync();musSync();if(muted)musStop(.15)}catch(e){}}
 else if(k==='b')INP.bullet();
 else if(G&&G.mode==='patchoice'){if(k==='1')INP.call('xp');else if(k==='2')INP.call('two')}
 else if(G&&G.mode==='kickoff'){if(k==='1')INP.call('deep');else if(k==='2')INP.call('onside')}
 else if(G&&G.mode==='live'&&G.play&&G.play.phase==='back'&&'12345'.includes(k)&&k)INP.throw(G.recs[+k-1]);
 else if(G&&G.mode==='live'&&k==='k'&&G.play&&G.play.opt&&!G.play.opt.done)INP.keep();   /* v3.81 READ OPTION: K keeps it during the mesh */
 else if(G&&G.mode==='presnap'){if((k==='arrowleft'||k==='arrowright')&&G.rn){INP.gapStep(k==='arrowright'?1:-1);e.preventDefault()}else if(k==='p'){if(!G.rn)INP.snap('pass')}else if(k==='r'){if(G.rn||rbBack())INP.snap('run')}else if(k==='c')openCalls();else if(k==='k'&&G.down===4)INP.call('punt');else if(k==='f'&&(G.down===4||lateKick())&&fgInRange())INP.call('fg')}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','w','s'].includes(k))ctrl.dir=0});
/* ---------- v2.06 UI step 6 part A: the game screen's DOM parts ----------
   BANNER (#gh): team chips and scores, the clock box with a green dot (running) or hollow square (stopped), PAUSE, down and distance. ghUpdate() copies the state the old canvas HUD drew, once a frame, and touches the DOM only when a value changed.
   CORNER BUTTON (#bPlay): PLAYS before the snap (and after a touchdown), JUKE while a runner has the ball, BULLET ON/OFF while a pass is being aimed. It sits in the lower corner BEHIND THE BALL: the offense drives left (FLIP) = lower right, drives right = lower left. The side is chosen when a pre-snap starts (updCtl) and does not change during the play.
   PLAYS SHEET (#gpl): that moment's choices. PAUSE SHEET (#gpz): RESUME, SETTINGS, HOW TO PLAY, LEAVE GAME; update() does not run while it is up (not for online games, which keep their own clock). */
const GPL={on:false},GPZ={on:false,v:'main'};
let CBS='r',GI={l:0,r:0,b:0},GEO={s:1,kb:1,Im:{t:0,r:0,b:0,l:0}};
const abbr=n=>{const w=String(n||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim().split(/\s+/).filter(Boolean),a=w[0]||'';return(a.length<3?a+w.slice(1).join(''):a).slice(0,3)||'---'};
const qLbl=g=>g.ot?'OT':'Q'+clamp(Math.ceil((g.qLen*4-g.clock)/g.qLen+.0001)-(g.hold&&g.clock>0&&Math.abs(g.clock/g.qLen-Math.round(g.clock/g.qLen))<1e-6?1:0),1,4);
/* the corner button's rectangle in drawing coordinates (the field tips keep clear of it, see hnBoxes in hp.js) */
function hintArea(){const m=12;let L=m+GI.l,R=W-m-GI.r;const c=cbRect();if(c){if(CBS==='r')R=Math.min(R,c.x0-m);else L=Math.max(L,c.x1+m)}
 try{const f=$('bFlag');if(false&&f&&GMD&&!f.classList.contains('hide')){const g=GEO;L=Math.max(L,(g.Im.l+8+f.offsetWidth)/g.s+m)}}catch(e){} /* v3.34: the FLAG button sits under the banner at the left */
 return{c:(L+R)/2,w:R-L}}
function cbBox(side){const g=GEO,w=CP_W*g.kb/g.s,h=54*g.kb/g.s,m=8/g.s,yb=FT+258+(g.sp-g.Im.b)/g.s-m;return side==='r'?[W-(g.Im.r/g.s+m)-w,yb-h,W-(g.Im.r/g.s+m),yb]:[g.Im.l/g.s+m,yb-h,g.Im.l/g.s+m+w,yb]}
function cbHits(side){const r=cbBox(side),ents=[...(G.ol||[]),G.qb,...(G.recs||[]),...(G.defs||[])].filter(Boolean);return ents.filter(e=>{const x=sx(e.x),y=sy(e.y);return x+8>r[0]&&x-8<r[2]&&y+6>r[1]&&y-26<r[3]}).length}
const cbClear=side=>cbHits(side)===0;
function cbRect(){const cd=$('cc'),card=!!cd&&!cd.classList.contains('hide'),bp=$('bPlay');if(!GMD||bp.classList.contains('hide'))return null;const g=GEO,w=(card?CC_W:bp.classList.contains('cp')?CP_W:128)*g.kb/g.s,h=(54+(card?4+CC_H:0))*g.kb/g.s,m=8/g.s,yb=FT+258+(g.sp-g.Im.b)/g.s-m;
 return CBS==='r'?{x0:W-(g.Im.r/g.s+m)-w,x1:W-(g.Im.r/g.s+m),y0:yb-h,y1:yb}:{x0:g.Im.l/g.s+m,x1:g.Im.l/g.s+m+w,y0:yb-h,y1:yb}}
const GHC={};
function ghT(id,v){if(GHC[id]!==v){const pv=GHC[id];GHC[id]=v;const e=$(id);e.textContent=v;if(/^ghs[12]$/.test(id)&&pv!==undefined&&+v>+pv&&!RM()){try{e.animate([{transform:'scale(1.6)',filter:'brightness(2)'},{transform:'none',filter:'none'}],{duration:480,easing:'ease-out'})}catch(x){}}}} /* v2.49: the banner score ticks up with a quick flash (none with reduced motion) */
function ghC(id,v){if(GHC['c'+id]!==v){GHC['c'+id]=v;$(id).className=v}}
/* v4.40 (bulletin #97): the strip under the scoreboard: your last snap against this defense (cleared when the other team has had the ball) and the THEY'RE EXPECTING line, in sentence case */
const hsCase=t=>{try{return sc(String(t))}catch(e){return String(t)}};
function hsStrip(){const e=document.getElementById('hstrip');if(!e)return;let r='',l='',sh=false;
 try{if(G&&!G.lv&&(G.mode==='presnap'||G.mode==='banner'&&!(G.bn&&G.bn.dl))&&G.rev){r=(G.rev.d?'Their last call: ':'Last play: ')+G.rev.n+(G.rev.l?' (showed '+G.rev.l+')':'');   /* play and defense names keep their capitals */sh=!!G.rev.l}
  if(G&&G.mode==='presnap'&&G.lh&&!G.lv&&!OL.on){const m=String(G.lh).match(/^THEY'RE EXPECTING (.+)$/);l=m&&S&&S.plays.some(q=>q.name===m[1])?"They're expecting "+m[1]:hsCase(G.lh)}}catch(x){}
 const k=r+'|'+l;if(e.dataset.k===k)return;e.dataset.k=k;e.hidden=!r&&!l;const a=e.querySelector('.hsr'),b=e.querySelector('.hsl');a.textContent=r;a.classList.toggle('sh',sh);b.textContent=l}
function ghH(id,v){if(GHC['h'+id]!==v){GHC['h'+id]=v;$(id).innerHTML=v}}
function ghUpdate(){
 if(!GMD||!G||!S)return;
 const c=Math.ceil(G.clock),rem=G.ot||G.half?G.clock:Math.max(0,G.clock-G.qLen*2),u=rem<=30?2:rem<=120?1:0;
 const run=G.mode==='live'&&!G.pat&&!G.hold&&!G.dfo&&G.clock>0&&!gpFrozen();
 let dd,cls='dd';
 if(G.dfo)dd=G.dfo.n&&G.mode!=='banner'?dfoDD():'THEIR BALL';
 else if((()=>{const t=document.getElementById('toask');return!!(t&&t.classList.contains('on'))})())dd='THEIR BALL';   /* v4.40 (#98 1): the timeouts question is about their drive: no stale down of yours */
 else if(G.poss==='opp'){if(G.online&&G.down){dd=G.pat?'TWO-POINT TRY':'THEIR '+ORD[Math.min(G.down,4)-1]+' & '+togo();if(!G.pat&&G.down>=4)cls='dd hot'}else dd='THEIR BALL'} /* t4: online, the defense banner carries the down and distance too */
 else if(G.mode==='kickoff'){dd='KICKOFF'}
 else if(G.mode==='patchoice'||(G.mode==='banner'&&G.bn&&/^TOUCHDOWN/.test(G.bn.t||''))){dd='TOUCHDOWN';cls='dd td'}
 else if((G.mode==='kickaim'&&G.ka&&G.ka.type==='xp')||(G.mode==='kick'&&G.kick&&G.kick.type==='xp'))dd='EXTRA POINT'; /* v3.37: the chip names the kick try */
 else if(G.pat)dd='TWO-POINT TRY';
 else if(!G.sn&&G.mode!=='presnap'&&G.mode!=='live'&&!G.online&&!OL.on)dd='KICKOFF'; /* v2.46: until the first snap; v3.37: but once the ball is set for a scrimmage play it shows down and distance */
 else{dd=ORD[Math.min(G.down,4)-1]+' & '+togo();if(G.down>=4)cls='dd hot'}
 ghT('gha1',(G.exh?'':lgRkT(S.lg&&S.lg.me))+abbr(S.name));ghT('gha2',(G.exh?'':lgRkT(G.opp.id))+abbr(G.opp.name));ghT('ghs1',''+G.me);ghT('ghs2',''+G.op);
 const k1=RUNU&&RUNU.g===G?RUNU.me.jersey.main:myC().c,k2=RUNU&&RUNU.g===G?RUNU.opp.jersey.main:G.oc.c; /* v2.46: the chips follow the jerseys worn */if(GHC.k1!==k1){GHC.k1=k1;$('ghc1').style.background=k1}if(GHC.k2!==k2){GHC.k2=k2;$('ghc2').style.background=k2}
 const hd=!G.dfo&&halfDue(),ql=hd?'Q2':qLbl(G),qn=/^Q[1-4]$/.test(ql)?+ql[1]:0,cq=hd?0:qn?Math.ceil(Math.max(0,G.clock-(4-qn)*G.qLen)):c; /* v2.13: the banner clock is the time left IN THE QUARTER (the game clock G.clock still counts the whole game; OT shows its own clock) */
 {const sh=!!G.to&&toIsOn()&&!G.ot&&!G.online&&!OL.on,pips=n=>[0,1,2].map(i=>`<b class="${i<n?'':'x'}"></b>`).join(''); /* v2.40: timeouts left, as marks under each team's name */
  ghH('ghto1',sh?pips(G.to.me):'');ghH('ghto2',sh?pips(G.to.op):'');$('ghto1').title=sh?G.to.me+' timeouts left':'';$('ghto2').title=sh?G.to.op+' timeouts left':'';
  ghC('bTo','bt tcp'+(toCan(false)&&toTl()<=120&&(qn===2||qn===4)?'':' hide'))} /* v2.46: only in the last 2 minutes of Q2 and Q4 */
 ghT('ghq',G.dfo?'POSS':ql);ghT('ght',G.dfo?G.dfo.n+'/'+G.dfo.N:Math.floor(cq/60)+':'+String(cq%60).padStart(2,'0')); /* v2.58: DEFENSE ONLY shows the possession number */
 ghC('ghdot','dot'+(run?'':' off'));$('ghdot').title=run?'Clock running':'Clock stopped';
 ghC('ghck','bck u'+u);ghC('gh','gh u'+u);ghT('ghdd',dd);ghC('ghdd',cls);
 /* the corner button */
 let m='',lab='';const p=G.play;
 if(G.dfo){m='';lab=''}
 else if(G.mode==='presnap'||G.mode==='patchoice'||G.mode==='kickoff'){m='plays';lab=G.mode==='presnap'&&!gpKick()?'CALL PLAY':'PLAYS'}   /* v3.22: the corner button is back (CALL PLAY opens the call sheet); the small tag above it names the call */
 else if(G.mode==='live'&&p&&p.runner){m='juke';lab='JUKE'}
 else if(G.mode==='live'&&p&&p.phase==='back'&&p.type==='pass'&&!p.dr){m='bullet';lab=G.bullet?'SOFT':'BULLET'} /* v2.46: the button says what a tap does */
 ghC('bMenu','bt mn'+((G.mode==='live'||G.mode==='kick'||G.lv)?' hide':''));pzHdr();   /* v4.28: while MENU / SETTINGS is open no game button (CHECK, REPLAY, FEEDBACK, PLAYS) shows through */ /* v2.34: MENU is out of the banner's way from the snap until the play is over, and while the defense phone watches a live play */
 const b=$('bPlay'),pn=m==='plays'?ccName():'';   /* v3.59: the called play's name sits on the button itself (no SUGGESTED box over the players) */
 const bs=pn?ccBeats():'';ghH('bPlay',pn?`<span class="bpt">${lab}</span><span class="bpn">${hmEsc(pn)}</span>${bs?`<span class="bpb">${hmEsc(bs)}</span>`:''}`:hmEsc(lab));   /* v4.39 (owner): the play's "beats ..." line under its name, when it fits (bpFit drops it) */ghC('bPlay','bt p big '+CBS+(lab==='CALL PLAY'||pn?' cp':'')+(pn?' nm':'')+(m?'':' hide'));b.dataset.m=m;if(pn)bpFit(b);
 if(m==='bullet')b.setAttribute('aria-pressed',G.bullet?'true':'false');else b.removeAttribute('aria-pressed');
 ccUpdate();try{recFlagUi()}catch(e){}try{ckDraw()}catch(e){}try{rplDraw()}catch(e){}}   /* v4.14: the REPLAY chip */   /* v4.09: CHECK */
/* PLAYS sheet */
/* v2.46: the [x] key hints show on a keyboard device, and on a touch screen only after a key has been pressed in this session */
let KEYUSED=false;const keyOn=()=>KEYUSED;   /* v3.60: key hints only after a key press, never on touch (a touch or a mouse click hides them again) */
try{addEventListener('pointerdown',e=>{if(e.pointerType==='touch')KEYUSED=false},true)}catch(e){}const kh=k=>keyOn()?' ['+k+']':'';
function gpItems(){const a=[];if(!G)return a;
 if(G.mode==='presnap'){const d4=G.down===4,lk=lateKick(),fs=d4?fourthSug():null,SG=' - SUGGESTED';   /* v3.41: 4TH-DOWN HELP marks one choice */
  if(d4){if(G.los>=50){a.push(['PUNT DEEP'+(fs==='punt'?SG:'')+kh('K'),()=>INP.call('punt'),fs==='punt'?1:0,0]);a.push(['PUNT SHORT',()=>INP.call('short'),0,0])}else a.push(['PUNT'+(fs==='punt'?SG:'')+kh('K'),()=>INP.call('punt'),fs==='punt'?1:0,0])} /* v3.27: past midfield there are two punts */
  if((d4||lk)&&fgInRange())a.push(['FIELD GOAL '+Math.round(fgDist())+' YD - '+Math.round(kMake(fgDist(),RO().k.acc,RO().k.rng,false,windAl())*20)*5+'%'+(fs==='fg'?SG:'')+kh('F'),()=>INP.call('fg'),fs==='fg'?1:0,0]); /* v3.27: only inside the kicker's range; the % is a good kick (kMake), rounded to 5 */
  if(d4&&fgInRange())a.push(['FAKE',()=>INP.call('fake'),0,0]); /* v3.28: one live snap from the kick formation */
  const gr=fs==='go'&&(togo()<=1||!!G.rn),gp=fs==='go'&&!gr;if(G.rn||rbBack())a.push([(d4?'GO FOR IT: RUN':'RUN')+(gr?SG:'')+kh('R'),()=>INP.snap('run'),!d4||gr,1]);   /* v3.62: no plain run with a wide RB */if(!G.rn)a.push([(d4?'GO FOR IT: PASS':'PASS')+(gp?SG:'')+kh('P'),()=>INP.snap('pass'),!d4||gp,1]);
  a.push(['CALL A PLAY'+(keyOn()?': '+callName()+' [C]':''),openCalls,0,0]);
  if(OL.on&&OL.wd)a.forEach((x,i)=>{if(i<a.length-1)x[0]=x[0].replace(/ \[[A-Z]\]$/,'')+' - LOCKED'})} /* t2: early on the field, the snap and the kicks wait for the defense's pick; CALL A PLAY stays open */
 else if(G.mode==='kickoff'){a.push(['KICK DEEP'+kh('1'),kickDeep,1,0]);a.push(['ONSIDE KICK'+kh('2'),kickOnside,0,0])}
 else if(G.mode==='patchoice'){a.push(['KICK XP +1'+kh('1'),()=>INP.call('xp'),1,0]);a.push(['GO FOR 2'+kh('2'),()=>INP.call('two'),0,0])}
 return a}
/* v3.27: under the kick sheet: the wind in one line, and the kicker's range when the field goal is out of it (no button then). 11 px or more. */
function gpNote(){if(G&&G.mode==='kickoff')return`<div class="gpn">ONSIDE RECOVERY ${Math.round(onsideP()*100)}% - ${onsideExp()?'THEY EXPECT IT':'A SURPRISE'}</div>`;if(!G||(G.mode!=='presnap'&&G.mode!=='patchoice'))return'';const w=windTxt(),out=G.mode==='presnap'&&(G.down===4||lateKick())&&!fgInRange();
 return(out?`<div class="gpn">KICKER RANGE ${Math.floor(kRange())} YD</div>`:'')+(w?`<div class="gpn">${hmEsc(w)}</div>`:'')}
let GPI=[];
function gpOpen(){if(GPL.on||GPZ.on||!G||!GMD||TURN.on||XP.on||HP.on||PC.on||document.querySelector('#app .screen.on'))return;
 GPI=gpItems();if(!GPI.length)return;
 const lab=G.mode==='patchoice'?'Extra point or two?':G.mode==='kickoff'?'KICKOFF':'PLAYS',e=$('gpl');
 const bt=(x,i)=>`<button class="bt ${x[2]?'p':''}" data-gp="${i}">${hmEsc(x[0])}</button>`;
 const g2=GPI.map((x,i)=>x[3]?bt(x,i):'').join(''),one=GPI.map((x,i)=>x[3]?'':bt(x,i)).join('');
 const nt=gpNote();e.innerHTML=`<div class="shp" role="dialog" aria-label="${lab}"><div class="lab">${lab}</div>${g2?`<div class="g2">${g2}</div>`:''}${one}${nt}</div>`;
 GPL.on=true;e.classList.add('on')}
function gpClose(){if(!GPL.on)return;GPL.on=false;const e=$('gpl');e.classList.remove('on');e.innerHTML=''}
$('gpl').addEventListener('click',e=>{if(e.target===$('gpl')){gpClose();return}
 const b=e.target.closest&&e.target.closest('[data-gp]');if(!b)return;const it=GPI[+b.dataset.gp];gpClose();if(it)it[1]()});
/* the corner button */
$('bPlay').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const m=$('bPlay').dataset.m;
 if(m==='juke')INP.juke();else if(m==='bullet')INP.bullet()});
/* v2.07: PLAYS opens CALL A PLAY itself; only a kicking situation (4th down, a field goal in the last 30 s of a half, or the choice after a touchdown) opens the small sheet */
const fgInRange=()=>fgDist()<=kRange();
function gpKick(){return!!G&&(G.mode==='patchoice'||G.mode==='kickoff'||(G.mode==='presnap'&&(G.down===4||(!!lateKick()&&fgInRange()))))}
function gpTap(){if(GPL.on||GPZ.on||!G||!GMD||TURN.on||XP.on||HP.on||PC.on||document.querySelector('#app .screen.on'))return;
 if(gpKick())gpOpen();else if(G.mode==='presnap')openCalls()}
$('bPlay').addEventListener('click',()=>{if($('bPlay').dataset.m==='plays')gpTap()});
/* ---------- v3.22: THE CALL TAG (v3.18 had a big card with a thumbnail and two buttons; the owner: "too big"). The corner button is back (CALL PLAY, #bPlay). Above it a small two-line tag names the call: SUGGESTED / YOUR PICK / RANDOM (+ FLIPPED) and the play's name. The default call is still suggestion 1 (cdSrc / cdIdx); RANDOM and FLIP live on the call sheet. Drawn from the game state, rebuilt only when what it shows changes. ---------- */
const CC_W=190,CC_H=40,CP_W=150;let CCK='';
const ccOn=()=>!!G&&G.mode==='presnap'&&!G.dfo&&!G.lv&&cdSrc()!==null;   /* v3.46: the suggested play name stays visible in the last seconds too (CALL A PLAY is on the PLAYS sheet) */
/* v3.59: the play name for the CALL PLAY button, in title case ("Curl Comeback"); none on the 4th-down PLAYS button unless a play is called */
function ccName(){try{if(!ccOn())return'';const i=cdIdx(),p=i>=0?S.plays[i]:null;return p?String(p.name).toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase())+(G.flip?' (flipped)':''):''}catch(e){return''}}
function bpFit(b){try{const n=b.querySelector('.bpn');if(!n)return;let z=13;n.style.fontSize=z+'px';while(z>10&&n.scrollHeight>n.clientHeight+1){z--;n.style.fontSize=z+'px'}
 const x=b.querySelector('.bpb');if(x){x.hidden=false;const kids=[...b.children].reduce((a,c)=>a+c.getBoundingClientRect().height,0);if(kids>b.clientHeight-2||x.scrollWidth>x.clientWidth+1||n.scrollHeight>n.clientHeight+1)x.hidden=true}}catch(e){}}   /* v4.39: the beats line only when the button has room for it */
/* v4.39 (owner): "if space on screen, show in the call button, under the play name, the 'beats x' line for that play, like suggested shows": the part of the play's one line from "beats" / "vs" on */
function ccBeats(){try{const i=cdIdx(),p=i>=0?S.plays[i]:null;if(!p)return'';const d=String(pcDs(p)||'');const m=d.match(/\b(beats|vs\.?|against)\b[^.]*/i);if(!m)return'';return 'Beats '+m[0].trim().replace(/^(beats|vs\.?|against)\s*/i,'')}catch(e){return''}}
function ccUpdate(){const el=$('cc');if(!el)return;
 if(true){if(!el.classList.contains('hide')){el.classList.add('hide');CCK=''}return}
 const i=cdIdx(),src=cdSrc(),p=i>=0?S.plays[i]:null,fl=!!G.flip;
 const k=[CBS,src,i,p?p.name:'',fl].join('|');if(k===CCK&&!el.classList.contains('hide'))return;CCK=k;
 el.className='cc '+CBS;
 el.innerHTML=`<div class="ccl">${src==='SUG'?'SUGGESTED':src==='PICK'?'YOUR PICK':'RANDOM'}${fl?' - FLIPPED':''}</div><b class="ccn">${p?hmEsc(p.name):'?'}</b>`}
/* v2.40 TIMEOUTS. G.to = {me,op} left this half (3 each, back to 3 at halftime; an old snapshot resumes with 3). The setting (hp.js, TIMEOUTS ON/OFF) is read live. Not in online games, not in overtime.
   You call one before a snap: MENU sheet (TIMEOUT, n LEFT) any time, or the chip by the clock in the last 2 minutes of a half. It stops the clock: the run-off after your last play (G.ro, p3.js) is given back. */
/* v3.90 stage 3: toLeft and toTl (timeouts left, seconds left in the half) are in eng.js */
function toCan(menu){return!!G&&!G.dfo&&G.mode==='presnap'&&!G.pat&&toLeft()>0&&G.clock>0&&!GPL.on&&!PC.on&&!XP.on&&!HP.on&&!TURN.on&&!DS.on&&(!!menu||!GPZ.on)&&!document.querySelector('#app .screen.on:not(#pzs)')}
function doTimeout(){if(!toCan(true))return false;   /* v3.90 stage 3: the screen's guard (no sheet or screen up) here; the timeout itself is the engine's (eng.js engTimeout) */
 engTimeout();
 try{pop('TIMEOUT · '+G.to.me+' LEFT',G.los,12,'#ffd400');sfx('catch')}catch(e){}
 gsWrite();return true}
$('bTo').addEventListener('click',()=>{$('bTo').blur();doTimeout()});
/* v2.40 HIT EFFECTS. A tackled player (runner, sacked QB, returner) flashes white for 3 drawn frames and the field shakes 2 px for about 120 ms. Off with the setting or when the system asks for reduced motion. Art and game state are untouched. */
const HIT={sh:0,last:''};
const hitOn=()=>{try{return hxIsOn()&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}};
function hitGo(e){if(!e||!G)return;const sk=e===G.qb&&!!G.play&&G.play.phase==='back';try{const k=cmHitSize(e,sk);sndHit(k,e.x);if(k>HITSTOP_MIN||sk)sndHitStop()}catch(x){}   /* v4.18: the hit sound by size and the hit-stop (snd.js) */
 if(!hitOn())return;e.hit=3;try{cmHit(e,sk)}catch(x){HIT.sh=.12}}   /* v4.16: the shake scales with the hit (cm.js) */
function hitTint(b){if(b.wt)return b.wt;const c=document.createElement('canvas');c.width=b.c.width;c.height=b.c.height;const g=c.getContext('2d');g.drawImage(b.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return b.wt=c}
function hitShake(dt){let v='';
 if(HIT.sh>0){HIT.sh-=dt;if(HIT.sh>0&&hitOn()){const a=HIT.amp||2,k=HIT.t0?Math.max(.25,HIT.sh/HIT.t0):1;v=((Math.floor(HIT.sh/.03)%2?1:-1)*a*k).toFixed(1)+'px 0px'}else HIT.sh=0}
 if(v!==HIT.last){HIT.last=v;for(const id of['cbg','c','cfg','ctp'])$(id).style.translate=v}}
/* PAUSE */
const gpFrozen=()=>GPZ.on&&!(G&&(G.online||OL.on)); /* an online game keeps running: the other player does not wait */
function pzDraw(){const e=$('gpz');
 e.innerHTML=`<div class="shp" role="dialog" aria-label="Paused"><div class="lab">PAUSED</div>${OL.on||G.online||G.dfo?'':`<div class="sm pzlv">Level: ${hmEsc(lvNow())}${G.ez&&DIFF()<DIFF0()?'':' · change in SETTINGS between games'}</div>`}<button class="bt p" data-pz="resume">RESUME</button>${toCan(true)?`<button class="bt" data-pz="to">TIMEOUT (${G.to.me} LEFT)</button>`:''}${recPzBtn()}<button class="bt" data-pz="set">SETTINGS</button><button class="bt" data-pz="help">HOW TO PLAY</button><button class="bt" data-pz="leave">${G&&G.trn?'EXIT TRAINING ROOM':'LEAVE GAME'}</button></div>`}
function pzHdr(){try{document.body.classList.toggle('pzon',!!GPZ.on);const mb=$('bMenu'),t=GPZ.on?'BACK':'MENU';if(mb&&mb.textContent!==t){mb.textContent=t;mb.setAttribute('aria-label',GPZ.on?'Back':'Menu')}}catch(x){}}
function pzOpen(){if(GPZ.on||!G||!GMD||DS.on||TURN.on||XP.on||HP.on||PC.on||document.querySelector('#app .screen.on'))return;
 gpClose();ctrl.ptr=false;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null;ctrl.dir=0; /* a finger that was down is let go */
 GPZ.on=true;GPZ.v='main';pzDraw();$('gpz').classList.add('on');pzHdr();try{$('gpz').querySelector('[data-pz=resume]').focus()}catch(x){}}
function pzSetClose(){const e=$('pzs');if(e){e.classList.remove('on');if(e.contains(document.activeElement))document.activeElement.blur()}GPZ.v='main'}
function pzClose(){if(!GPZ.on)return;pzSetClose();GPZ.on=false;const e=$('gpz');e.classList.remove('on');e.innerHTML='';pzHdr()}
function pzEsc(){if(GPZ.v==='set')pzSetClose();else pzClose()}
/* v3.37: MENU > SETTINGS has the same GAME / DISPLAY / DEVICE tabs and rows as HOME > SETTINGS (hs.js hsSetBody), one heading */
function pzSetDraw(){const e=$('pzs');if(!e)return;const t=setKey(GPZ.st||'play'),y=e.scrollTop;
 e.innerHTML=`<div class="xpc"><h1 class="mh">SETTINGS</h1>${hsSetWrap(t,true,'data-pzt')}</div>`;   /* v4.38: the same category rail as HOME > SETTINGS (no ACCOUNT, no LEAGUE in a game); v4.28: no BACK at the bottom: the header's MENU is a yellow BACK */
 try{stSync()}catch(x){}e.scrollTop=y}
function pzSet(){let e=$('pzs');
 if(!e){e=document.createElement('div');e.id='pzs';e.className='screen ovp';e.style.background='rgba(4,7,16,.9)';e.tabIndex=-1;$('app').appendChild(e);
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();pzSetClose()}});
  e.addEventListener('click',x=>{const tb=x.target.closest&&x.target.closest('[data-pzt]');if(tb){GPZ.st=tb.dataset.pzt;pzSetDraw();return}if(x.target===e||(x.target.closest&&x.target.closest('[data-pz=back]')))pzSetClose()})}
 pzSetDraw(); /* v2.96: while an online room is live the report can be sent from here (it opens over this panel and leaves the room alone) */
 GPZ.v='set';e.classList.add('on');e.scrollTop=0;try{e.focus()}catch(x){}}
$('gpz').addEventListener('click',e=>{if(e.target===$('gpz')){pzClose();return}
 const b=e.target.closest&&e.target.closest('[data-pz]');if(!b)return;const a=b.dataset.pz;
 if(a.startsWith('fl:'))recFlagPick(a.slice(3));else if(a==='resume')pzClose();else if(a==='to'){pzClose();doTimeout()}else if(a==='rec')recSave(b);else if(a==='recsend')recSend(b);else if(a==='set')pzSet();else if(a==='help')hpOpen(true);else if(a==='leave')xpOpen(true)});
$('bMenu').addEventListener('click',()=>{$('bMenu').blur();if(GPZ.on){pzEsc();return}pzOpen()});   /* v4.28: while MENU or SETTINGS is open it reads BACK: one step back */ /* v2.34: MENU (was the PAUSE icon): the same sheet */
/* portrait turn-sideways prompt: EXIT does what LEAVE GAME does (the same confirm panel; it is shown in place of the prompt and the prompt comes back after KEEP PLAYING) */
$('tUp').addEventListener('click',()=>{upSet(true);fit()}); /* v2.46: turns on UPRIGHT PLAY and goes straight to the game */
$('tExit').addEventListener('click',()=>{if(DS.on){closeDesigner();return}if(!G){renderHub();return}
 if(XP.on)return;const t=$('turn');t.classList.add('xo');TURN.xp=true;xpOpen(true);if(!XP.on){TURN.xp=false;t.classList.remove('xo')}});
function turnXpEnd(){if(!TURN.xp)return;TURN.xp=false;$('turn').classList.remove('xo')}

/* v1.75: safe areas. A hidden probe element reads the phone's env(safe-area-inset-*); setInsets({t,r,b,l}) overrides it for tests (null clears).
   The game box gets a margin of max(8px, inset+4px) per side. In the CSS rotation the phone's insets are mapped to the game's sides:
   ROT 1 (rotate 90deg): game top = phone right, right = bottom, bottom = left, left = top. ROT -1: top = left, right = top, bottom = right, left = bottom. */
let INS_OVR=null;
function insets(){if(INS_OVR)return INS_OVR;
 try{const c=getComputedStyle($('saProbe')),f=k=>Math.max(0,parseFloat(c[k])||0);return{t:f('paddingTop'),r:f('paddingRight'),b:f('paddingBottom'),l:f('paddingLeft')}}catch(e){return{t:0,r:0,b:0,l:0}}}
function setInsets(o){INS_OVR=o?{t:Math.max(0,+o.t||0),r:Math.max(0,+o.r||0),b:Math.max(0,+o.b||0),l:Math.max(0,+o.l||0)}:null;fit()}
/* v3.53 TABLETS (shortest side 700 px or more; owner, Dec 11, 2026: "don't crowd it to the edges, make it comfortable"): a solid top band the system can blur
   (iPadOS 26 draws its own blurred edge over home-screen apps and Safari) = the safe-area top + 24 px, at least 44 px; and 28 px more on the left, right and bottom.
   They go through the same insets every screen already respects (--pt --pr --pb --pl, the game banner, the corner buttons). The field keeps its size: on a tablet it is
   limited by the width, so the band and the bottom margin come out of the letterbox. Phones: unchanged. */
const TAB_BAND=24,TAB_BAND_MIN=44,TAB_M=28;
function tabPad(I){if(Math.min(innerWidth,innerHeight)<700)return I;return{t:Math.max(TAB_BAND_MIN,I.t+TAB_BAND),r:I.r+TAB_M,b:I.b+TAB_M,l:I.l+TAB_M}}
function fit(){
 const W0=innerWidth,H0=innerHeight,wr=$('wrap'),a=$('app');
 const up=coarse()&&H0>W0; /* a touch screen held upright */
 const mn=UIM.has(UI.scr); /* v2.00: a menu screen is showing (UI.scr is set by show() in p1.js) */
 ROT=!mn&&up&&upOn()?rotPref():0;turnSet(!mn&&up&&!upOn());
 GMD=!mn&&!DS.on;if(!GMD)HR=0;a.classList.toggle('gm',GMD);a.classList.toggle('ds',!!DS.on&&!mn);a.classList.toggle('mn',mn);a.classList.toggle('sh',mn&&UI.sh);a.classList.toggle('bare',mn&&UI.sh&&UI.bare);a.classList.toggle('hm0',mn&&UI.sh&&!!UI.hm); /* v2.01: sh = the nav shell is up (destination screens), bare = without nav and header */
 const I=tabPad(insets()),mg=v=>Math.max(8,v+4);
 if(mn){ /* menus: the whole window inside the safe areas, never rotated, never 16:9; their text comes from the CSS tokens, not from the 16:9 box */
  for(const k of['position','width','height','left','top','transform','transformOrigin'])wr.style[k]='';
  /* v2.01: with the nav shell up the safe areas go to the nav, header and view (--pt --pr --pb --pl, so the nav bar paints under the home bar and the rail under the notch); without it #wrap carries them as before */
  wr.style.padding=UI.sh?'0':I.t+'px '+I.r+'px '+I.b+'px '+I.l+'px';
  a.style.setProperty('--pt',I.t+'px');a.style.setProperty('--pr',I.r+'px');a.style.setProperty('--pb',I.b+'px');a.style.setProperty('--pl',I.l+'px');
  a.style.width='100%';a.style.height='100%';a.style.fontSize='';return}
 const GW=ROT?H0:W0,GH=ROT?W0:H0; /* the game's own width and height (swapped when rotated) */
 if(ROT){
  Object.assign(wr.style,{position:'fixed',width:H0+'px',height:W0+'px',transformOrigin:'0 0'});
  if(ROT===1)Object.assign(wr.style,{left:W0+'px',top:'0px',transform:'rotate(90deg)'});
  else Object.assign(wr.style,{left:'0px',top:H0+'px',transform:'rotate(-90deg)'})}
 else{for(const k of['position','width','height','left','top','transform','transformOrigin'])wr.style[k]=''}
 if(GMD){ /* v2.06: the game screen. #app is the whole window (the field may run under the notch, the sides and the home bar); the DOM banner takes the top; the canvas is the field band (FT..FB, 258 rows) scaled to the rest of the height and as many columns as the width needs */
  const Im=ROT===1?{t:I.r,r:I.b,b:I.l,l:I.t}:ROT===-1?{t:I.l,r:I.t,b:I.r,l:I.b}:{t:I.t,r:I.r,b:I.b,l:I.l};
  /* v3.55 TABLETS: the field itself sits inside the side margins (28 px), but never smaller than a 1024-wide tablet's field (players keep their v3.53 size there) */
  const fm=Math.min(GW,GH)>=700?Math.max(0,Math.min(TAB_M,Math.floor((GW-1024)/2))):0,FW=GW-2*fm;
  const kb=clamp(GH/390,1,1.5),kk=.9*kb,bh=Math.round(34*kk)+Math.round(Im.t),fh=Math.max(40,GH-bh),s0=FW/600,hsH=Math.round(18*kb),hrm=Math.min(18,Math.max(8,Math.ceil(hsH/Math.min(s0,fh/266)))),hr=clamp(Math.floor(fh/s0-258),hrm,18),s=Math.min(fh/(258+hr),s0),cw=Math.max(120,Math.round(FW/s)),chh=(258+hr)*s,sp=Math.max(0,(fh-chh)/2); /* v2.10: HR extra rows above the band (heads at the top sideline): 18 when the width limit leaves black strips anyway (free), at least 8 on tall-narrow phones (about 3% smaller) */ /* v2.07: never narrower than 50 yards (600 columns); when the width limit wins the field band is centered and the spare rows above and below are black */
  wr.style.padding='0';a.style.width=GW+'px';a.style.height=GH+'px';a.style.fontSize='';
  HR=hr;
  if(cv.width!==cw||cv.height!==258+HR){cv.width=cw;cv.height=258+HR;cx.imageSmoothingEnabled=false} /* resizing a canvas resets its context */
  if(cvF&&cvT){ /* v2.18: the top layer matches the field canvas; the figure layer has the screen's own pixels: FIG.R device pixels per game unit (CSS scale s times the device pixel ratio, at most 6) */
   const R=Math.min(6,FIG.cap,Math.max(1,s*Math.max(1,Math.min(4,window.devicePixelRatio||1)))),fw=Math.round(cw*R),fh=Math.round((258+HR)*R);
   if(cvT.width!==cw||cvT.height!==258+HR){cvT.width=cw;cvT.height=258+HR;if(TX)TX.imageSmoothingEnabled=false}
   if(cvF.width!==fw||cvF.height!==fh||FIG.R!==R){cvF.width=fw;cvF.height=fh;FIG.R=R;FIG.bmp={}}}
  parkFit(s,bh+sp,chh,GH,bh);
  W=cw;H=258+HR;VW=W/PPY;GI={l:Im.l/s,r:Im.r/s,b:Math.max(0,(Im.b-sp)/s)};GEO={s,kb,Im,sp,ct:bh+sp,ch:chh};
  a.style.setProperty('--hsh',hsH+'px');a.style.setProperty('--fm',fm+'px');a.style.setProperty('--k',kk);a.style.setProperty('--kb',kb);a.style.setProperty('--bh',bh+'px');a.style.setProperty('--ct',(bh+sp)+'px');a.style.setProperty('--ch',chh+'px');
  a.style.setProperty('--pt',Im.t+'px');a.style.setProperty('--pr',Im.r+'px');a.style.setProperty('--pb',Im.b+'px');a.style.setProperty('--pl',Im.l+'px');return}
 /* the play designer keeps the 16:9 box and its 640x360 drawing */
 if(cv.width!==640||cv.height!==360){cv.width=640;cv.height=360;cx.imageSmoothingEnabled=false}
 W=640;H=360;VW=W/PPY;GI={l:0,r:0,b:0};
 const M=ROT===1?{t:mg(I.r),r:mg(I.b),b:mg(I.l),l:mg(I.t)}:ROT===-1?{t:mg(I.l),r:mg(I.t),b:mg(I.r),l:mg(I.b)}:{t:mg(I.t),r:mg(I.r),b:mg(I.b),l:mg(I.l)};
 const w=Math.max(40,Math.min(GW-M.l-M.r,(GH-M.t-M.b)*16/9,1280));
 wr.style.padding=M.t+'px '+M.r+'px '+M.b+'px '+M.l+'px';
 a.style.width=w+'px';a.style.height=w*9/16+'px';a.style.fontSize=Math.max(6,w/78)+'px';
 if(cvF&&DS.on){ /* v2.39: the designer's figures are on the figure layer too, sharp: FIG.R device pixels per drawing unit (the CSS scale of the 640x360 drawing times the device pixel ratio, at most 6) */
  const R=Math.min(6,Math.max(1,w/640*Math.max(1,Math.min(4,window.devicePixelRatio||1)))),fw=Math.round(640*R),fh=Math.round(360*R);
  if(cvF.width!==fw||cvF.height!==fh||FIG.R!==R){cvF.width=fw;cvF.height=fh;FIG.R=R;FIG.bmp={}}}}
/* v1.89: TURN YOUR PHONE SIDEWAYS. On a touch screen held upright (and UPRIGHT PLAY off) a full-screen prompt covers the game and the game waits: frame() skips update(), and
   every pointer and key event is stopped before it reaches the game. It goes away the moment the window is wider than tall and play resumes exactly where it was. */
const TURN={on:false};
const isIOS=()=>{try{return/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}catch(e){return false}};
/* v3.51: a tablet reads "Turn your iPad sideways" (another tablet: "tablet"); a phone as before */
const isTablet=()=>Math.min(innerWidth,innerHeight)>=700;
const isIPad=()=>/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function turnWord(){try{const h=document.getElementById('turnh');if(h)h.textContent='TURN YOUR '+(isTablet()?(isIPad()?'IPAD':'TABLET'):'PHONE')+' SIDEWAYS'}catch(e){}}
function turnSet(v){v=!!v;if(v===TURN.on)return;TURN.on=v;if(v)turnWord();if(!v)turnXpEnd();
 const e=$('turn');if(e){e.classList.toggle('on',v);e.setAttribute('aria-hidden',v?'false':'true')}
 if(v){ctrl.ptr=false;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null}} /* a finger that was down when the phone turned is let go */
for(const ev of['pointerdown','pointermove','pointerup','pointercancel','click','dblclick','touchstart','touchmove','touchend','keydown','keyup','wheel'])
 addEventListener(ev,e=>{if(!TURN.on||TURN.xp)return;if(e.target&&e.target.closest&&e.target.closest('#tExit,#tUp'))return;if(ev==='pointerup')fsTry();e.stopImmediatePropagation();if(ev!=='pointerup'&&ev!=='pointerdown'&&ev!=='touchstart'&&ev!=='touchend'&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
const fitSoon=()=>{fit();setTimeout(fit,120);setTimeout(fit,450)}; /* the phone reports its new size a moment after it turns */
addEventListener('resize',fit);addEventListener('orientationchange',fitSoon);addEventListener('pageshow',fitSoon);addEventListener('focus',fit);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fitSoon()});
if(window.visualViewport)visualViewport.addEventListener('resize',fit);
/* bonus: on the first tap of a portrait touch screen try fullscreen and a landscape lock (Android). v1.89: on an iPhone or iPad only when UPRIGHT PLAY is ON; if the device turns, the window is no longer portrait and the prompt / rotation turns itself off */
let fsTried=false;
function fsTry(){if(fsTried)return;if(!(coarse()&&innerHeight>innerWidth))return;if(isIOS()&&!upOn())return;
 fsTried=true;try{const p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}}
document.addEventListener('pointerup',fsTry,{capture:true});
UI.ready=true;fit();try{pbList()}catch(e){}openMenu();olBoot();ttlShow();setTimeout(()=>{try{pbSync('start')}catch(e){}},3000);   /* v2.53: the one playbook is read (or merged from the saves, first run) before any league loads; HOME is the permanent title screen */
try{styInit()}catch(e){}   /* v3.41: an existing phone starts in COACH */
requestAnimationFrame(frame);
window.__pp={hsSetWrap,pfRows,pfTap,boTop,volGet,volMute,volPaint,musFam,musSwap,hsSetBody,BQ,bqOn,bqP,bqInv,bqMap,bqSet,bqPref,bqRow,bqFig,ptc,netOff,netMark,netPaint,netPending,NET_SEL,WXG,AMB,ambGame,nightOn,wxLook,pgsWant,pgsRun,hlsHtml,hlsDots,ambRows,flPic,flOpts,FLC,SNW,PKX:()=>PK,volSet,volGain,silOn,silSet,silRow,silCan,fxRow,sndDuck,crowdSync,MU,MP,musWant,musFan,musTick,musSet,musicOn,musRow,musStop,UIX:()=>UI,SND,sndLevel,sndFan,sndHit,sndHitStop,sndHsOn,sndTick,sndWhistle,sndHut,sndOut,crowdOn,crowdSet,crowdRow,SND_DATA,hitGo,muted:()=>muted,setMuted:v=>{muted=!!v},ACX:()=>AC,OFF_CONCEPTS,ofxLv,ofxSet,ofxGroups,ofxCards,ofxCur,ofxInfo,ofxForm,openBook:()=>openBook(),cmHitSize,cmLead,cmTdHold,HITX:()=>HIT,PSX:()=>PS,pvSetX:v=>pvSet(v),RPL,rplOpen,rplClose,rplSave,rplHas,HLlast:()=>HL.last,HLrp:()=>HL.rp,TRN,trnOpen,trnGo,trnAgain,trnLeave,trnArm,getDEFF:()=>[DEFFORCE,LOOKFORCE,CHEAT_K],dsTeamKey,dsOppKey,dsHubLine,dsStart,dsScout:(...a)=>dsScout(...a),dsGame:()=>dsGame(),getPERS:()=>PERSONALITY,crFatal,crKept,instCardHtml,instOn,DA,DA_IO,daRow,daClick,daDelete,ttlSet,TTL_DAYS,ttlOff:v=>{if(v!=null)TTL_OFF=v;return TTL_OFF},hsAcctInner,holeSpot,holeScore,orsHotConvert,orsHotIdx,ckDo,ckCan,setORS:(a,b,c)=>{SIT_ON=a;OPT_ON=b;HOT_AUTO=c},DEF_VAR,DEF_VONLY,DC_ALSO,DEF_BASIC,DEF_BASIC_IDS,dfBasicId,dfVar,dcChips,defId,readOrder,roOn,roThumb,setRO:v=>v24Set('ro',!!v),CHEAT_SPLIT,chPick,chDeep,CHEAT_P,setCheatK:v=>{CHEAT_K=v},tnReadPlay,tnLogP,PLAY_COUNTER,PLAY_HURTS,cnPlayRead,cnBeats,intBehind,setIBF:v=>{INT_BEHIND_F=v},getIBF:()=>INT_BEHIND_F,tnOffType,shgShare,shgCard,SHG_URL,SHG_QR,shgBtns,nvNotesSince,olLobby,olVerState,olVerHtml,olMyV,coachNote,cnTryLine,cnCheck,cnEnd,TN_COUNTER,tnCounterDef,cnPost,CNP,grn,rngSeed,INP,engTimeout,engOn,engEmit,toAnswer,pbpOpen,endGameShow,showHalfShow,toAskShow,gameStep,gameFacts,templateRecap,seasonFacts,seasonRecap,rcpText,aiCheck,aiAsk,AI,rcRead,rcPut,rcFor,rcpPost,rcpSeason,aiDayLeft,DC_FAM,playMax,NFLR,TN,tnSits,tnLog,tnRead,tnReadSit,tnLevel,TN_CAP,tnCounterDef,tnQ,tnDefTypes,tnCounterOff,tnHalfLine,tnPick,tnCtx,tnLv,pwShare,dfoTn,memAdd,NV,nvCheck,nvBar,nvHost,nvSeen,nvNotesSince,nvWhatsNew,nvUpdNote,NV_UPD:()=>NV_UPD,cgMake,cgPut,cgClose,acMoveWhy,acMoveLine,acMoveAsk,cgMovedMark,cgGet,cgRead,optStep,OPT:()=>OPT,OPT_AI,optTap,optInit,OPT_RC,pbUse,openDesigner,closeDesigner,v24On,fgDue,bkNag,bkAskedSet,bkAsked,xoDrOthers,xoHoleList,xoSurplus,cbHelp,afIsOn,hsInk,hbInk,whiteLook,oppAlt,hnx0:()=>{HNX=[]},hnReset,FLIPG:()=>FLIP,rbBox,rsdSide,slRecap,rcLines,hnStrN,HNB:()=>HNB,drawRunRead,PLR,plKey,boxHTML,thumb,PW:()=>PW,pwQB,drawRunX,SLANT:()=>SLANT,slantPick,slSide,slEnc,slDec,slSlide,dcSlSet,DC:()=>DC,rtWord,bkHash,btOffer,btNeedAsk,chV,cgNewerOnline,cgUpload,endPlay,startSit,sitNorm,sitApply,sitStartSpot,SIT_PRESETS:()=>SIT_PRESETS,qNow,timeUp,CR_EARN:()=>CR_EARN,crGame,crEarnLine,crWhy,playDs,pcDs,pcNm,nmFit,hbPool,hmTeamOv,lvName,lvNow,lvNext,lvAdjAsk,lvAdjAnswer,fgPost,LV_LINE:()=>LV_LINE,GSX:(v)=>sx(v),GSY:(v)=>sy(v)-(GMD?FT-HR:0),runGaps,gapSet,gapTap,gapStep,gapComputer,gapShow,gapAt,gapInside,olTurn,olTurnTxt,olPlaying,dfSpecialOK,pickSit,dfCtx,OLT:()=>OLT,assignDef,defCtx,alignDef,drawDefOv,dcJobs,dcSpots,DEFDS:()=>DEFD,formation,rbBack,gpItems,oppPossession,myTimeouts,pbpBar,PBP:()=>PBP,kh,doTimeout,xpOpen,toAskDef,ovTest:()=>({rev:OVR,hn:HNX.slice(),ft:FT,cbs:CBS,l:cbHits("l"),r:cbHits("r"),W}),dcAutoPick,olTeam,olHomeCard,olKeyGet,lkTryAgain,lkDrop,glSetTab,glRender,awToast,rrDraftDay,xhSaved,hmExh,notice,acRefresh,acRow,acMoveToAccount,acCanMove,acIsMine,acWho,noticeClear,qkFirstQ,openSet:typeof openSet!=="undefined"?openSet:null,acWarm,ACW,acReady,acSignOut,acFinishRedirect,acSignIn,acLogLine,ACC,CGX:()=>CG,ERRSX:()=>ERRS,isTablet,turnWord,usgGet,usgReport,repReset,repSend,USG,buildReport,hlEnd,hlSnap,hlClear,HL,hlRow,hlGo,hlSkip,hlClose,hlG,hlOn,render,pdaRow,rtRow,PDA,pdwPlay,pdwConcept,pdwDelete,thumbBig,rdRow,BORS,boTab,pdaPartSend,pdaPartSave,xpLeave,qLbl,PDA_K,pdaStart,pdaEnd,pdaFlush,pdaRetry,pdaQ,pcsGet,pcsReport,pcsReset,rtAsk,recHas,REC_GET:()=>REC,rpSend,AW,AW_MS,awS,awPog,awPogOf,awRvOf,awSeason,awShare,awCard,awHistHtml,awOn,lgAfterGame,lgSeasonEnd,lgNextOpp,glOpen:typeof glOpen!=="undefined"?glOpen:null,lgTab,ptOf:pt,ROTv:()=>ROT,pickLook,tutDraw,fgPost,tuCur,sx,sy,cvEl:()=>cv,hbRo,kpOn,kpOf,kpSet,kpFaBetter,kpAutoCut,kpDr,kpXoLines,xoStart,xoDraw,checkFullL:L=>FULL.checkFull(L),styPick,styCur,styHidden,fourthSug,starterIdx,autoUpSpend,kicksAuto,upAuto,STY_IO,STYLES,PC,pcsDraw,gpItems,endGame,kickFire,tutGo,TUT,tutMove,tutSkip,tuWait,tutPlayNow,throwAt,throwTo,openCalls,closeCalls,startKickAim,ezDrop,DIFF,DIFF0,hmQuickApply,HOME,REC,recFlagOk,recFlagOpen,recFlagPick,recSet,recSave,recSend,recGz,recHas,recDot,kickDeep,kickOnside,onsideP,onsideOk,showKickoffChoice,ctrl,kRushT,kBlockP,kBlockChance,fakeKeep,kMake,windAl,windNew,gpNote,kRange,windTxt,oppK,fgInRange,dcName,defId,dfoRunPlay,paStep,runBlocks,runAuto,drawHand,applyCall,setRoutes,drawScene,callInit,pbLibRestore,ghUpdate,openBook,hmOpen,BOK,dciOpen,cdSet,cdFlip,cdSrc,cdIdx,cdOn,cdMode,sugCached,callSnap,playType,playMax,formGroup,playTag,pbMine,PF,pfTap,pfMatch,favToggle,favHas,favRename,favDrop,flipPlay,ccUpdate,ccOn,FORMS,get PCS(){return PC},protBl,blockFree,BLK_READ,pbTidy,pbCallFix,pbIsOldShipped,pbNoteHub,OLDLIB,OLDSEED,PB_OLD,protT,pickDef,pickSit,pickWeighted,defSit,dfCtx,defRMZ,PROT,hmCopyLeague,hmCpFill,sugTop3,sugSit,sugFeat,sugLine,sugHtml,pzSet,rpOpen,rpClose,buildReport,LK,lkRxEv,olExit,olLeave,olIn,olLog,olgLoad,olgStart,olgSt,olgChk,olgWrite,olgReport,olgPing,OLG,olBarModel,olBarSync,olLinkK,OL_CONN,OL_AWAY,olGone,olFin,hbRec,openCoach,upOld,upNew,stdCap,upNoteHub,aiRow,aiLevel,hmAiT,AIT,stdRatingsOf,stdLeagueAvg,stdPower,dcSel:v=>{DC.sel=v},pickSit,lkTagSync,lkStatus,olRoute,fxl:()=>fx,moment,MQ,mqPump,showBanner,notice,mqCovered,mqBottomBusy,lgLabel,stdConsGi,runnerStep,rpSend,RP,zlSet,zlOn,hmCtCopy,hmCtInner,hmCtTeams,buildReport,lnXApply,pbLostOk,pbSync,pbPlan,pbLost,pbRestore,pbAskDo,pbAskHtml,pbLostHtml,pbList,pbFlush,pbMerge,pbText,PBK,saveAudit,saveUpdate,SVU,acAdopt,rdVis,foSetSel,foDressT,hmStartCloud,acLoadList,ACC,FIG,PERF,perfTick,hsAcctInner,lgPvSet,lgRkT,lgRk,lgBracket,LNK,DD,dTrk,dSpd,dReact,dSack,dDisg,pickDef,LGSTD,dfCard,LF,lfFull,lfOn,lfDraw,lfStep,lfSave,lfTap,lfDepthOK,lfDepthOpen,lfDepthSave,lfDepthDraw,lfEntries,FULL_RULES,xoOn,xoDraw,xoStart,xoCall,xoFinish,xoCanUp,xoUpTap,xoHint,xoSurplus,xoAutoCut,xoDcOf,xoFull,rrFill,stdFitTeam,openHome,DFO_SK,dfoStart,dfoPtr,dfoEnd,dfoDD,dfoCalled,DFO_N,dfoPbk,BRAIN,dfoObsPre,dfoObsLive,hmOpen,xexOpen,hsSetTab,hsInfo,hsSetTabs,pbList,pbMerge,PBK,HS,lgCol,lgColOk,czColWarn,xhQuick,XH,xhLeave,RUNU:()=>RUNU,xhQsPulse,scoreTD,confetti,roar,buzz,sndSet,bzSet,sfx,ttlShow,hpCards,hbInk,COLORS,cssK,rsz,kickFull,KN,cancelR,gpItems,keyOn,hmBks,whiteLook,pickSix,gsLine,ghUpdate,stdLookBack,stdCfgOf,stdOrder,hmRename,hmDraft,hmMake,hmShape,hmStart,hmName,hmNew,lgStand,lgOpenStand,lgPoTie,lgSimMine,openSet,persRec,persOpen,persTake,PERS,PERS_N,scoutPhrases,scoutTxt,SCOUT_T,defLean,defBlitz,pickWeighted,memLean,memAdd,DEFD,styOpp,styNorm,newFranchise,renderHub,drvPref,openExh,v24Set,setPresnap,EXHset:v=>{EXH=v},mkOpp,pop,toLeft,toCan,toTl,doTimeout,hitGo,hitOn,hitTint,HIT,hitShake,oppTimeouts,figFront,figFMake,figSide,fgFrontSolve,fgFrontDraw,FIGX,FRB,DS_SC,hmPlay,exportCode,bkUnpack,bkCommit,lnMenu,lnLeave,lnFlush,lnBuy,lnPlayLabel,lnHubClick,lnOpen,lnWatch,lnUnwatch,lnAfterGame,lnPlayGo,lnSimGo,lnWaitHub,LN:LNK,LNC,CG,ACC,acSignIn,acSignOut,acFinishRedirect,acRow,acSaveRow,acCreate,hmStartCloud,acLoadList,acOpenCloud,acRows,acMark,acHint,acEmail,lnEnter,lnTakeover,LNA,lnAdv,lnIsCommish,lnSimMine,lnAdvHtml,lnDerive,lnPull,lnFind,lnJoin,lnShape,lnCur,lnLast,lnWeeksOf,lnLocalize,lnKeepLocal,lnPanel,lnJoinHtml,FULL,LGFULL,gsResume,LGD,simOppDrv,drvOn,drvSet,drvCtx,drvMix,drvRng,LGE,bkPack,bkShape,bkInfo,STD,STD_RULES,STD_CFG,stdView,stdSync,stdAttach,stdDerive,stdDraft,stdNew,stdRt,stdGame,stdPoPairs,stdFinishWeek,stdEndRegular,stdPoRound,stdSimRestPo,stdSimMy,stdNewSeason,openRoster,RR,rrInjLine,rrYours,rrList,rrCard,rrHand,stdStars,stdStandIn,stdFitTeam,stdSnap,stdYourSet,STD_POS,hmInj,stdTarget,stdCanUp,stdBuy,lgSimMy,lgAfterGame,lgSeasonEnd,lgSync,lgRt,hbOff,hbBuy,hbHub,upCost,migrate,slotInfo,sqNote,gsWrite,gsPeek,gsMatch,gsRead,newSeason,SAVE_VERSION,odCut,halfDue,timeUp,startMyDrive,pvIsOn,pvSet,PS,PKW,parkWant,parkRun,parkSkip,parkEnd,parkZ,parkCam,parkShot,PARK_MS,PK,parkBuild,parkDraw,figBmp,FIG,SPR_SCALE,figStance,shK,fgSolve,drawP,drawBall,flGet,flSet,flSetMid,flSetEz,flSetWx,flMidGet,flEzGet,flWxGet,fl:{build:flBuild,pic:flPic,K:FLK,C:FLC,wear:flWear,names:FL_NAMES,mids:FM_NAMES,ezs:FE_NAMES,wxs:FX_NAMES,roll:wxRoll,rain:wxRain,R:RAIN,opts:flOpts,ezShade:FL_EZS},oppDrive,simOpp,PBP,pbpShow,pbpSkip,pbpGo,pbpBtn,upSpent,upSh:upShift,upShift,stdRelief,stdSetRelief,stdCostR,stdOppLine,RELIEF_SLOPE,RELIEF_CAP,STD_NEAR,teamPower,stdLeagueAvg,stdPower,stdCost,stdSpent,stdRatingsOf,UPSHIFT,UPCAP,LK,LV,lkUp,lkEnc,lkDec,lvStep,lvHold,lvGhost,lkEnts,czWarn,lgNextOpp,afSet,OLN_D,OLN_L,defaultUni,outlineRule,uniFix,jClose,dE76,cRat,rLum,cbSim,awayUni,oppAlt,unisSet,afIsOn,unis:()=>RUNU,formation,gpOpen,gpTap,sc,tn,cam:()=>cam,vw:()=>VW,gpKick,camBehind,gpClose,pzOpen,pzClose,pzEsc,cbRect,ghUpdate,goForTwo,gpOn:()=>GPL.on,pzOn:()=>GPZ.on,cbSide:()=>CBS,geo:()=>GEO,gi:()=>GI,BOK,ST,openBook,boDraw,lgStand,lgSubs,cardSvg,dcSvg,dcSpots,dcCacheClear,defCtx,sepDef,fitRoster,dfParse,DFA,DEF_BASIC,dfxAdv,dciOpen,dciClose,dcTx,DEFD,FM,UI,SHL,shDraw,hmTab,fit,show,hpOpen,rpOpen,cgOpen,bkOpenImport,dcAsk,gsAsk,showSeasonEnd,showHalf,foPlay,foOpen,foDress,foPaint,foBack,foSimShow,FO,openSet,openCoach,openExh,openLook,openHelp,OL,olSend,olTick,olRcPack,rcLines,dtSet,dtIsOn,recap:()=>G&&G.recap,nmRoster,nmMore,HOME,turn:()=>TURN.on,upOn,upSet,isIOS,intercept,RET,glAdd,glBuild,glText,glLogText,glModel,glRating,glOpen,glClose,GL:()=>GL,afterScore,safety,turnover,secondHalf,dcPickStyle,defcall:()=>dcIsOn(),setDefcall:cdSet,dc:()=>({on:DC.on,sel:DC.sel,start:DC.start}),dcGo,dcSelect,dcFactors,dcTend,dcFam:DC_FAM,DEFD,simOpp,oppPossession,speed:()=>{const m=gameSpeed();return{cur:spdN,n:spdN,mult:m,step:SPD_STEP[spdN-1]}},spdMul:SPD_MUL,spdStep:SPD_STEP,czSetColor,czRedraw,czDraw,FIGPV,figPv,setSpeed:spdSet,xpOpen,xpOn:()=>XP.on,gsHas,hints:()=>Object.assign({},hnGet()),hintStr:hnStr,helpOpen:hpOpen,helpClose:hpClose,helpOn:()=>HP.on,TK,resolveCatch,zoneStep,floatF,airSpd,simOpp,getSprite,sx,sy,DX,ctrl:()=>ctrl,pt,rot:()=>ROT,fit,setInsets,insets,version:APP_VERSION,buildReport,openReport:rpOpen,closeReport:rpClose,snapInfo,resumeGame:gsResume,saveNow,updateCheck:nvCheck,setRotPref,renderHub,updCtl,lateKick,NFLC,lgNew,lgSimMine,lgMake,lgOpenStand,openMenu,renderHome,HOME,delSlot,rdIdx,loadSlot,lgPoGames,lgCfg,lgSchedule,lgSeedPO,lgOrder,lgStand,setDef:id=>{DEFFORCE=id||null},setLook:id=>{LOOKFORCE=id||null},DEFD,openCalls,setRoutes,callPlay,openDesigner,routePath,playToRoute,DS:()=>DS,spriteGrid,defaultUni,resetSprites,dress,S:()=>S,G:()=>G,update,snap,camX:()=>cam.x,throwTo,throwAt,kickFire,startKickAim,predictRec,aimLanding,doKick,juke,startGame,newFranchise,endGame,setCtrl:c=>Object.assign(ctrl,c),sim:simOpp,render,renderHub,tiltV2:on=>{DC_TILT_V2=!!on;LGD.tiltV2(on)},tiltTable:()=>DC_T,dcAutoCall,lgPoTie,lgPoCoin,sty:t=>typeof t==='number'?styTeam(t):t&&typeof t==='object'?styNorm(t.sty):null,styNorm,wdFix,lgUni,jClose,olUni,czSet,czWd,czRebuild,czUnis,czUniK,czOwnOf,czEditsOf,czSleeveSame,kpPost,KP,fgPal,fgDraw,figMake,styFix,styGive,styMake,styClass,styOpp,styMine,STY_CLS,LG,lgFit,shTop,foPaintAll,foRes,foFitNames,shNavFit,FO_POS,figPv,throwSpd,setHash:v=>{HASHSTART=!!v},hashOn:()=>HASHSTART,hashDy,playToRouteDy,hashBd,BD};
try{ppBoot.done()}catch(e){}try{crKept()}catch(e){}   /* v4.11: the last line of the game's script: the start-up screen goes (head.html) */
})();
</script></body></html>
