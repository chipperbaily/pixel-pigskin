/* ---------- v6.35 (#683) THE SNAP STAYS AT ONE PLACE ON THE SCREEN, ALSO NEAR A GOAL LINE (PIXEL, side view) ----------
   The camera used to stop at the end line, so the QB moved left on the screen near a goal line. Now it may go as far out as the line of scrimmage asks for, and no farther during the play; what comes into view behind the end zones is Art's
   stand (endstand.js, PPEND), in the home team's color, painted once per color and kept. BEHIND QB has its own camera, GRIDIRON its own stand in the pack.
     EST.lim(x)   the camera's left edge, kept inside today's limits (yards)     EST.field()   the stands on the field canvas (drawField)     EST.clip(fn)   draws the routes, but not over the wall and the seats */
const EST=(()=>{
let key='',pic=null;
const K=UNIT*40/PPEND.FW,m=Math.round(PPEND.M*K),sat=h=>{const q=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return Math.max(...q)-Math.min(...q)};
function lim(x){const s=G?G.los-camBehind():0;return clamp(x,Math.min(-10,s),Math.max(110-VW,s))}
/* the stronger of the end zone's two colors is the wall's */
/* the stadium's two colors, the stronger one first; the stands along the sidelines wear them too (bgf.js, v6.52) */
function stdCol(){const e=ezC();return sat(e.d)>=sat(e.c)?[e.d,e.c]:[e.c,e.d]}
function stdPic(){const e=stdCol(),k=e.join();if(key!==k){key=k;pic=PPEND.paint(PPY,K,{c:e[0],d:e[1]});PK.key=''}return pic}
/* both ends on one canvas; y0 = the row of the picture's top edge */
function stdPut(g,y0){for(const px of[-10,110]){const xa=Math.round(sx(px)),d=(px<0?-1:1)*(FLIP?-1:1);if(d>0?xa>=W:xa<=0)continue;const c=stdPic();
 g.save();g.imageSmoothingEnabled=false;g.translate(xa,y0);g.scale(d,1);g.drawImage(c,0,0);g.fillStyle='#10182a';g.fillRect(c.width,0,2000,c.height);g.restore()}}
const near=()=>!!G&&GMD&&(sx(-10)>0&&sx(-10)<W||sx(110)>0&&sx(110)<W);
function stdField(){try{if(near())stdPut(cx,FT-m)}catch(e){quiet('est:field',e)}}
function clip(fn){if(!near())return fn();const e=PPEND.PART.wall[0],a=sx(-10-e),b=sx(110+e);cx.save();cx.beginPath();cx.rect(Math.min(a,b),0,Math.abs(b-a),H);cx.clip();try{return fn()}finally{cx.restore()}}
/* the strips above and below the field are the park's canvas: the stand goes on every fresh copy of it */
{const p0=parkDraw;parkDraw=function(on){let n=0;try{if(on&&near())stdPic();n=PK.draws}catch(e){quiet('est:park',e)}p0(on);try{if(on&&BX&&PK.draws!==n&&near()){BX.save();BX.setTransform(1,0,0,1,0,0);stdPut(BX,PK.AB+HR-m);BX.restore()}}catch(e){quiet('est:park',e)}}}
return{cols:stdCol,lim,field:stdField,clip,at:()=>[key,near()]}})();
