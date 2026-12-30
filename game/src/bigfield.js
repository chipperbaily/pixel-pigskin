/* PPBIG: what a field wears for a big game. Standalone, no page globals. Yards.
   badge({k:'rk'|'lg'|'po'|'fn'|'ko', t: letters, c, d, px: 1 = PIXEL's letters}) -> a 480 x 400 canvas, the mark that lies on both 25s
   strip(px, py, c, o) -> the sideline between the 25s, 50 yd wide, 6 yd deep, the field's edge on top: the coaches box solid white, then the team area in the home team's dark color. The same mirrored, so FLIP doesn't matter
   TRY = the short line of the extra point / two-point try, KICK = the kickoff X (yards from the goal line) */
var PPBIG=(function(){'use strict';
const v3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=v3(a);b=v3(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')},lum=h=>{const q=v3(h);return(q[0]*.3+q[1]*.59+q[2]*.11)/255};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function star(g,x,y,r,col){g.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.42:r,t=-Math.PI/2+i*Math.PI/5;g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.closePath();g.fillStyle=col;g.fill()}
function cup(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=9;[-1,1].forEach(q=>{g.beginPath();g.ellipse(q*46,-34,24,26,0,0,7);g.stroke()});g.beginPath();g.moveTo(-50,-72);g.lineTo(50,-72);g.quadraticCurveTo(48,14,10,24);g.lineTo(10,46);g.lineTo(34,54);g.lineTo(34,72);g.lineTo(-34,72);g.lineTo(-34,54);g.lineTo(-10,46);g.lineTo(-10,24);g.quadraticCurveTo(-48,14,-50,-72);g.closePath();g.fill();g.restore()}
const PATH={rk:g=>{g.moveTo(240,14);g.lineTo(452,66);g.lineTo(452,214);g.quadraticCurveTo(440,326,240,388);g.quadraticCurveTo(40,326,28,214);g.lineTo(28,66);g.closePath()},
 lg:g=>{g.moveTo(112,30);g.lineTo(368,30);g.lineTo(464,200);g.lineTo(368,370);g.lineTo(112,370);g.lineTo(16,200);g.closePath()},
 ko:g=>{for(let i=0;i<24;i++){const q=i%2?.8:1,t=i*Math.PI/12;g.lineTo(240+Math.cos(t)*222*q,200+Math.sin(t)*192*q)}g.closePath()}};PATH.po=PATH.fn=PATH.lg;
/* the quiet mark: grass inside, so men stand on grass (as the midfield logo). White line, a border in the team's color, a see-through white sign */
function bigBadge(o){if(o.solid)return badge0(o);const cv=mk(480,400),g=cv.getContext('2d'),fin=o.k==='fn',d=o.d&&Math.abs(lum(o.d)-lum(o.c))>.12?o.d:'#ffc324',grn=h=>{const q=v3(h);return q[1]>q[0]*1.25&&q[1]>q[2]*1.25},q0=fin||grn(o.c)||lum(o.c)>.62?d:o.c,b=lum(q0)>.8?'#3a4a68':mix(q0,'#ffffff',.18),p=()=>{g.beginPath();PATH[o.k](g)};g.lineJoin='round';
 p();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=26;g.stroke();g.save();p();g.clip();g.clearRect(0,0,480,400);p();g.fillStyle='rgba(255,255,255,.13)';g.fill();g.globalAlpha=.85;p();g.strokeStyle=b;g.lineWidth=60;g.stroke();g.restore();
 const W=mk(480,400),w=W.getContext('2d'),tx=(t,y,max,size)=>{const F=o.px?'"Press Start 2P",monospace':'"Arial Black","Atk",Arial,sans-serif',f=z=>w.font=(o.px?'':'900 ')+z+'px '+F;f(size);const l=w.measureText(t).width;if(l>max)f(size*max/l);w.textAlign='center';w.textBaseline='middle';w.fillStyle='#fff';w.fillText(t,240,y)};
 if(o.k==='rk')star(w,240,206,116,'#fff');else if(o.k==='lg')tx(o.t||'LG',206,290,170);else if(o.k==='ko')tx('KO',206,260,180);else cup(w,240,200,1.5,'#fff');g.globalAlpha=.5;g.drawImage(W,0,0);return cv}
function badge0(o){if(o.k==='fn'){const w=o.d&&Math.abs(lum(o.d)-lum(o.c))>.2?o.d:'#ffc324';o=Object.assign({},o,{c:w,d:o.c})}const cv=mk(480,400),g=cv.getContext('2d'),d=o.d&&Math.abs(lum(o.d)-lum(o.c))>.2?o.d:lum(o.c)>.55?'#101018':'#ffffff',p=()=>{g.beginPath();PATH[o.k](g)},ink=lum(o.c)>.62?'#101018':'#ffffff';g.lineJoin='round';
 p();g.strokeStyle='#ffffff';g.lineWidth=26;g.stroke();p();g.fillStyle=o.c;g.fill();g.save();p();g.clip();g.fillStyle=mix(o.c,'#000000',.28);g.beginPath();g.moveTo(0,400);g.lineTo(480,60);g.lineTo(480,400);g.fill();g.restore();
 g.save();p();g.clip();p();g.strokeStyle=d;g.lineWidth=22;g.stroke();g.restore();
 const F=o.px?'"Press Start 2P",monospace':'"Arial Black","Atk",Arial,sans-serif',tx=(t,y,max,size)=>{g.font=(o.px?'':'900 ')+size+'px '+F;const w=g.measureText(t).width;if(w>max){size*=max/w;g.font=(o.px?'':'900 ')+size+'px '+F}g.textAlign='center';g.textBaseline='middle';g.lineWidth=size*.16;g.strokeStyle='rgba(8,10,18,.75)';g.strokeText(t,240,y);g.fillStyle=ink;g.fillText(t,240,y)};
 if(o.k==='rk')star(g,240,206,138,d);
 else if(o.k==='lg')tx(o.t||'LG',206,330,190);
 else if(o.k==='ko')tx('KO',206,300,200);
 else if(o.k==='po')cup(g,240,200,1.75,d);
 else cup(g,240,200,1.75,d);
 return cv}
function bigStrip(px,py,c,o){o=o||{};const D=o.depth||[2.8,6],cv=mk(Math.round(50*px),Math.round(D[1]*py)),g=cv.getContext('2d'),T=lum(c)>.62?mix(c,'#20302a',.5):mix(c,'#20302a',.42),e=Math.max(1,Math.round(.35*px));
 g.fillStyle=T;g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#ffffff';g.fillRect(0,0,cv.width,Math.max(2,Math.round(D[0]*py)));g.fillRect(0,0,e,cv.height);g.fillRect(cv.width-e,0,e,cv.height);return cv}
/* the dotted line around the field: [x0, y0, x1, y1] in yards, x 0..120, y 0..FW. e = beyond the end lines, a = beside the field, b = around the coaches box and team area (25 to 25); L, V = how long a dash is along and across the field: on PIXEL's squashed field V is longer, so they look the same. Every side begins and ends with a dash: the corners meet */
function bigDots(e,a,b,L,V){L=L||.9;V=V||L;const FW=160/3,o=[],run=(x0,y0,x1,y1)=>{const l=Math.hypot(x1-x0,y1-y0),D=x0===x1?V:L,n=Math.max(0,Math.round((l/D-1)/2)),k=l/(2*n+1);for(let i=0;i<=n;i++){const p=2*i*k/l,q=(2*i+1)*k/l;o.push([x0+(x1-x0)*p,y0+(y1-y0)*p,x0+(x1-x0)*q,y0+(y1-y0)*q])}};
 [[0,-1],[FW,1]].forEach(([Y,s])=>{if(b===a)run(-e,Y+s*a,120+e,Y+s*a);else{run(-e,Y+s*a,34,Y+s*a);run(86,Y+s*a,120+e,Y+s*a);run(34,Y+s*a,34,Y+s*b);run(86,Y+s*a,86,Y+s*b);run(34,Y+s*b,86,Y+s*b)}});[-e,120+e].forEach(x=>run(x,-a,x,FW+a));return o}
return{badge:bigBadge,strip:bigStrip,dots:bigDots,TRY:2,KICK:35}})();
