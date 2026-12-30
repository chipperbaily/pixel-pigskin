
/* ---------- drawing ---------- */
const sx=x=>FLIP?W-(x-cam.x)*PPY:(x-cam.x)*PPY,sy=y=>FT+y*UNIT;
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}; /* v2.49: reduced motion: no slides, no confetti */
/* v5.89 (#536): TEXT DRAWN ON THE FIELD. The pixel font is for big words (12 and up: titles, scores, !); anything small is the plain font (Atk). Nothing on the game's canvas is under TX_MIN px on the
   screen: size is raised, whatever the caller asked (the canvas's own scale and cx's are counted). big = true / false says it outright. txw = a line's width in the plain font. window.__TXL (tests) lists each line drawn. */
const TX_MIN=11,TX_BIG=12,txFont=(z,big)=>big?z+'px "Press Start 2P",monospace':'700 '+z+'px Atk,sans-serif';
function txw(s,z){try{cx.save();cx.font=txFont(z,false);const w=cx.measureText(s).width;cx.restore();return w}catch(e){return s.length*z*.62}}
function txFloor(size){try{const c=cx.canvas;if(c!==cv&&c.height!==cv.height)return size;   /* a card's drawing keeps its own size; the field's own layer is as tall as the canvas */const m=cx.getTransform();return Math.max(size,Math.ceil(10*TX_MIN*(typeof TXZ!=='undefined'?TXZ.k:1)/(cssK()*(Math.hypot(m.a,m.b)||1)))/10)}catch(e){return size}}
function txt(s,x,y,size,col,al,big){if(big===undefined)big=size>=TX_BIG;const z=txFloor(size);y+=(z-size)*.35;if(window.__TXL)try{const m=cx.getTransform();window.__TXL.push([String(s),z*cssK()*Math.hypot(m.a,m.b),!!big])}catch(e){quiet('p4-draw:txt',e)}cx.font=txFont(z,big);cx.textAlign=al||'left';cx.fillStyle='#000';cx.fillText(s,x+1,y+1);cx.fillStyle=col||'#fff';cx.fillText(s,x,y)}
/* v2.46: readable game text. cssK() = CSS px per drawing row (the canvas is scaled up to the screen; rotated 90 degrees the rows run across); the kick screen is drawn scaled by k, so its units are k times smaller. rsz() is the font size in drawing units that is at least min CSS px tall; rtx() draws such text on a dark half-opaque strip (the pixel font is exactly 1 em wide). */
function cssK(){try{const r=cv.getBoundingClientRect(),h=ROT?r.width:r.height;return h>0&&cv.height>0?h/cv.height:1}catch(e){return 1}}
function rsz(base,min,k){return Math.max(base,Math.ceil(min/(cssK()*(k||1))))}
function rstrip(s,x,y,z,al){const w=txw(s,z),x0=al==='center'?x-w/2:al==='right'?x-w:x;cx.fillStyle='rgba(6,10,20,.58)';cx.fillRect(Math.round(x0-3),Math.round(y-z-1),Math.round(w+6),Math.round(z+5))}
function rtx(s,x,y,base,min,col,al,k){const z=rsz(base,min,k);rstrip(s,x,y,z,al);txt(s,x,y,z,col,al,false);return z}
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
 const hash=Math.exp(-Math.pow((Math.abs(u)-HASH_Y/20)/.1,2))*.35;   /* v5.39: the wear on the hashes follows HASH_Y (p2.js): u is -1..1 across the 40-yard field */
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
 const none=o.ez===6;if(none)ezL=ezR=FPAL.turf;   /* v6.25 (#661): END ZONES None: the field's own grass with white painted lines */
 const t0=performance.now(),K=FLK[look],c=document.createElement('canvas');c.width=FLPW;c.height=FLPH;const g=c.getContext('2d');if(!g)return null;
 /* 1: mow stripes every 5 yards and the two end zones in the teams' own colors */
 for(let k=0;k<24;k++){const x0=flip?FLPW-(k+1)*5*PPY:k*5*PPY;g.fillStyle=k<2?ezL:k>=22?ezR:(k&1?FPAL.turf:FPAL.turf2);g.fillRect(x0,0,5*PPY,FLPH)}
 /* 2: the end zone pattern in the second shade (45 degrees on the screen for the stripes and slashes). STRIPES: a band every 0.9 yard, 5% toward white (the old look). The others: SOLID has none; the second shade is 7 to 8% from the team color (darker on a pale end zone, lighter on a dark one); uia check 11 and flt.js measure the team name and the goal line against both shades */
 let im=g.getImageData(0,0,FLPW,FLPH),d=im.data;const ezW=10*PPY,sh=FL_EZS[o.ez]||0;
 if(sh>0){const nL=flip?o.nR:o.nL,nR=flip?o.nL:o.nR,bL=flip?ezR:ezL,bR=flip?ezL:ezR; /* the left end of the picture holds ezL unless the drive is flipped */
  const tgt=(nm,bg)=>o.ez===0?255:(flLum(bg)>.35?0:255),tL=tgt(nL,bL),tR=tgt(nR,bR); /* a pale end zone gets a darker second shade, a dark one a lighter one, so the pattern always shows */
  for(let r=0;r<FLPH;r++)for(let q=0;q<2*ezW;q++){const left=q<ezW,cc=left?q:FLPW-ezW+(q-ezW),u=left?cc:FLPW-1-cc;if(!flEzOn(o.ez,u,r,cc))continue;const T=left?tL:tR,i=(r*FLPW+cc)*4;d[i]+=(T-d[i])*sh;d[i+1]+=(T-d[i+1])*sh;d[i+2]+=(T-d[i+2])*sh}}
 g.putImageData(im,0,0);
 if(none)for(const x0 of[0,FLPW-ezW]){g.save();g.beginPath();g.rect(x0,0,ezW,FLPH);g.clip();g.strokeStyle='rgba(255,255,255,.42)';g.lineWidth=3;g.beginPath();for(let k=-FLPH;k<ezW+FLPH;k+=2.5*PPY){g.moveTo(x0+k,0);g.lineTo(x0+k+FLPH,FLPH)}g.stroke();g.restore()}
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
 if(o.mid===5)seaPaint(g);   /* v5.69 (#430): the season emblem, painted: under the lines, the rain, the snow and the night (sea.js). It is brighter than the .10 cap on midfield art (ui-rules v2.90): the owner's pick, season emblems only */
 if(o.bg)BGF.bake(g);   /* v6.51 (#778): the logos on the 25s */
 /* 5 (v2.90, rain): wet turf = the chosen look made darker, a little bluer and less saturated, then a few soft lighter sheen patches between the hashes */
 if(o.wet){im=g.getImageData(0,0,FLPW,FLPH);d=im.data;
  for(let i=0;i<d.length;i+=4){const r=d[i],gg=d[i+1],b=d[i+2],y=.299*r+.587*gg+.114*b;
   d[i]=Math.max(0,(y+(r-y)*.8)*.85-3);d[i+1]=Math.max(0,(y+(gg-y)*.8)*.85);d[i+2]=Math.min(255,(y+(b-y)*.8)*.85+9)}
  g.putImageData(im,0,0);
  for(let k=0;k<9;k++){const px=(14+k*11.5+flH2(k,3)*5)*PPY,py=FLPH*(.42+.2*flH2(k,7)),rx=(3.2+2.4*flH2(k,11))*PPY,ry=rx*.27;
   g.save();g.translate(px,py);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,'rgba(255,255,255,.075)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(-rx,-rx,2*rx,2*rx);g.restore()}}
 try{ambBake(g,o)}catch(e){quiet('p4-draw:flBuild',e)}   /* v4.22: snow dusting and the night tint (amb.js), baked like the wet turf */
 /* 6: the midfield decoration at about 30% (PANTHER the old art; MONOGRAM and SHIELD from the team colors; STAR stays the per-frame ring and star of drawField) */
 if(typeof o.mid==='string'){const p=RT_PIC[o.mid.slice(1)];if(p){g.imageSmoothingEnabled=true;g.globalAlpha=.3;g.drawImage(p,Math.round(FLPW/2-79),Math.round(FLPH/2-45));g.globalAlpha=1}}   /* v5.75 (#446): a midfield from the cosmetics pack (rt.js) */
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
function wxTint(){if(!GMD||!G)return;let want='';try{want=ambFilter()}catch(e){want=wxRain()?'brightness(.78) saturate(.85)':''}   /* v4.22: rain and night (amb.js) */if(WXG.tint!==want){WXG.tint=want;try{$('cbg').style.filter=want}catch(e){quiet('p4-draw:wxTint',e)}}}
function flOpts(){let L=null,n=false;try{L=wxLook();n=nightOn()}catch(e){L=wxRain()?'rain':null}return{mid:flMidGet(),ez:flEzGet(),wet:L==='rain',snow:L==='snow',night:n}}   /* v4.22: rain, snow and night as drawn (amb.js) */
/* v5.08 (#226, owner: 'endzone color and name should just be the home team on both ends'): the home team. G.home is false when you play away (league games, an online guest),
   so the opponent is home; true or unset (SCRIMMAGE, the host) means you. Both end zones take its colours and name in every view (side, BEHIND QB, park, REPLAY, HIGHLIGHTS). */
function homeAway(){try{return !!(G&&(G.home===false||(G.online&&typeof OL!=='undefined'&&OL.seat==='g')))}catch(e){return false}}   /* an online guest plays at the host's field */
function homeC(){try{return homeAway()&&G.oc?G.oc:myC()}catch(e){return myC()}}
/* v6.09 (#630): the end zone's color d and its name's color c. A team made in MY TEAM has its MAIN color there, as on MY TEAM > FIELD and in GRIDIRON; the others keep the dark shade of their color */
function ezC(){const a=homeC();try{const t=!homeAway()?S.lg.teams[S.lg.me]:S.lg&&!S.sbx&&S.lg.teams[G.opp.id]||G.opp;if(!(t&&(t._rt||S.mt&&!homeAway()||t.wd&&t.wd.k))||t.col.c!==a.c)return a;
 return{d:a.c,c:cRat(a.c,a.d)>=3?a.d:cRat(a.c,'#ffffff')>=cRat(a.c,'#101018')?'#ffffff':'#101018'}}catch(e){return a}}
function homeN(){try{return homeAway()&&G.opp?G.opp.name:S.name}catch(e){return S.name}}
function flPic(look,flip,notex,oo){ /* the cached picture for a look and the field choices (also used by the tests; notex = a one-off build without the grass specks, for the contrast checks, never cached; oo = optional {mid,ez,wet} instead of the settings) */
 const lc=ezC(),rc=lc,ezL=lc.d,ezR=rc.d,o=Object.assign(flOpts(),{bg:BGF.key()},oo||{});   /* v5.08 (#226): both end zones are the home team's */
 o.nL=lc.c;o.nR=rc.c;const mc=myC();o.c1=mc.c;o.c2=mc.d;o.nm=S.name;
 const key=look+'|'+(flip?1:0)+'|'+ezL+'|'+ezR+'|'+o.mid+'|'+o.ez+'|'+(o.wet?1:0)+(o.snow?'s':'')+(o.night?'n':'')+'|'+((o.ez!==0&&o.ez!==1)||o.mid===2||o.mid===4?lc.c+'|'+rc.c:'')+(o.mid===2||o.mid===4?'|'+mc.c+'|'+mc.d+'|'+(S.name||''):'')+(o.mid===5?'|'+seaKey():'')+(o.bg?'|'+o.bg:'');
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
  cx.fillStyle=ez&&flEzGet()!==6?ezC().d:(((yd+10)/5)%2?FPAL.turf:FPAL.turf2);cx.fillRect(a,FT,b-a+1,FB-FT);
  if(ez){cx.save();cx.beginPath();cx.rect(a,FT,b-a+1,FB-FT);cx.clip();cx.strokeStyle='rgba(255,255,255,.09)';cx.lineWidth=5;cx.beginPath();for(let k=-FB;k<b-a+FB;k+=14){cx.moveTo(a+k,FT);cx.lineTo(a+k+(FB-FT),FB)}cx.stroke();cx.restore()}}
 if(!grassPat)grassPat=grassTile();
 if(grassPat){const m=((cp%64)+64)%64;cx.save();cx.translate(FLIP?m-64:-m,FT);cx.fillStyle=grassPat;cx.fillRect(0,0,W+128,FB-FT);cx.restore()}
}
