/* PPEND: the stand behind an end zone (board #683). One drawing for both engines, seen from above: s = yards outward from the end line (0 to LEN), y = yards across the field, from -M to FW+M.
   paint(px, py, o) -> a canvas, LEN*px wide and (FW+2M)*py high, the end line at its left edge. px, py = pixels a yard; o = {c, d: the home team's two colours, full: how full the seats are (.8), park: 1 = PIXEL's sand}
   PART = where the grass strip, the wall and the seats begin and end in s; rise(s) -> [x, z] stands it up for cameras that look from the side: the wall is upright, the seats climb. Quiet on purpose: everything is dark and close in tone. Standalone, no page globals. */
var PPEND=(function(){'use strict';
const FW=160/3,M=8,LEN=40,PART={grass:[0,4.6],wall:[4.6,5.8],seats:[5.8,40]};
const v3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=v3(a);b=v3(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')},lum=h=>{const q=v3(h);return(q[0]*.3+q[1]*.59+q[2]*.11)/255};
function endPaint(px,py,o){o=o||{};const wide=px/py>1.6,ROW=wide?.75:1.45;   /* PIXEL's yard is 12 pixels one way and under 5 the other: a man is a small square there too */
 const cv=document.createElement('canvas');cv.width=Math.round(LEN*px);cv.height=Math.round((FW+2*M)*py);const c=cv.getContext('2d');let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
 const Y=y=>(y+M)*py,q=(s,y,ws,wy,col)=>{const a=Math.round(s*px),b=Math.round(Y(y));c.fillStyle=col;c.fillRect(a,b,Math.max(1,Math.round((s+ws)*px)-a),Math.max(1,Math.round(Y(y+wy))-b))};
 const T=lum(o.c||'#7a1522')>.62?mix(o.c,'#0b1020',.55):mix(o.c||'#7a1522','#0b1020',.32),T2=mix(o.d||'#ffc324','#0b1020',.3),all=FW+2*M;
 /* the strip behind the end line: the field's sand or a darker grass, and the white border */
 q(0,-M,4.6,all,o.park?'#8f8764':'#2a6632');for(let i=0;i<260;i++)q(R()*4.4,-M+R()*all,.18,.35,o.park?'#847c5a':'#26602e');q(0,0,.34,FW,'#eef2f0');q(4.05,-M,.55,all,'rgba(0,0,0,.28)');
 /* the wall: pads in the team's colour with a light top edge */
 q(4.6,-M,1.2,all,T);for(let y=-M;y<FW+M;y+=4.2)q(4.6,y,1.2,.22,mix(T,'#000000',.45));q(4.6,-M,.18,all,mix(T,'#000000',.35));q(5.55,-M,.25,all,mix(T,'#ffffff',.45));
 /* the seats: rows across the field, stairs between the blocks, one walkway */
 const S0='#222d42',S1='#2c3951',ST='#3b475d',CR=['#6f7d96','#4d5d7c','#8b8f9c','#5b6a52','#7a6656'].map(h=>mix(h,S0,.25)),HM=mix(T,'#ffffff',.14),H2=mix(T2,S0,.25),HR=['#3a2c24','#241d1b','#6e5236','#8a6d49','#4c3527',o.c||'#7a1522'].map(h=>mix(h,S0,.2));   /* heads from above: hair and caps */
 q(5.8,-M,LEN-5.8,all,S0);const W0=20.8,W1=22.6,stairs=[];for(let y=FW/2-5.5;y>-M-12;y-=11)stairs.unshift(y);for(let y=FW/2+5.5;y<FW+M+12;y+=11)stairs.push(y);
 for(let s=6.2;s<LEN;s+=ROW){if(s+ROW>W0&&s<W1)continue;q(s,-M,wide?.17:.42,all,S1);
  for(let y=-M+.3+(R()*.5);y<FW+M;y+=1.02){if(stairs.some(t=>y>t-1.15&&y<t+.7))continue;const r=R(),k=R(),j=(R()-.5)*.3,z=R(),b=(R()-.5)*(wide?.12:.3);if(r>(o.full||.86))continue;const col=k<.46?HM:k<.6?H2:CR[Math.floor(R()*5)],hd=HR[Math.floor(z*6)];
   if(wide){const X=Math.round((s+.3+b)*px),V=Math.round(Y(y+j));c.fillStyle=col;c.fillRect(X,V-1,4,5);c.fillRect(X+1,V-2,3,7);c.fillStyle=hd;c.fillRect(X+2,V,3,3)}
   else{const X=(s+.72+b)*px,V=Y(y+j+.4);c.fillStyle=col;c.beginPath();c.ellipse(X,V,.36*px,.5*py,0,0,7);c.fill();c.fillStyle=hd;c.beginPath();c.arc(X+.14*px,V,.25*px,0,7);c.fill()}}}
 for(const t of stairs){q(5.8,t-.55,LEN-5.8,1.1,ST);for(let s=6.2;s<LEN;s+=ROW/2)q(s,t-.55,.16,1.1,'#2f3a4e')}
 q(W0,-M,W1-W0,all,ST);q(W0,-M,.2,all,'#59667f');q(W1-.2,-M,.2,all,'#262f41');
 /* it gets darker towards the back */
 const g=c.createLinearGradient(5.8*px,0,cv.width,0);g.addColorStop(0,'rgba(8,12,24,.10)');g.addColorStop(1,'rgba(8,12,24,.62)');c.fillStyle=g;c.fillRect(5.8*px,0,cv.width,cv.height);return cv}
const rise=s=>s<=4.6?[s,0]:s<=5.8?[4.6+(s-4.6)*.05,(s-4.6)*1.25]:[4.66+(s-5.8)*.86,1.5+(s-5.8)*.5];
return{FW,M,LEN,PART,paint:endPaint,rise}})();
if(typeof module!=='undefined')module.exports=PPEND;
