/* PPRINGS: the KNOCKOUT championship rings (board #622). One picture per rank, drawn as SVG text; no page, no storage.
   ring(rank, wins, px): rank 0 COPPER to 9 HALL OF FAME; wins 1, 3, 5, 10 add diamonds, side diamonds, a crown; px <= 44 draws the simple small one.
   none(rank, px): the empty place of a ring you don't have yet. NAMES: the ten ranks. */
const PPRINGS=(function(){'use strict';
const NAMES=['COPPER','BRONZE','SILVER','GOLD','PLATINUM','EMERALD','DIAMOND','ALL-PRO','LEGEND','HALL OF FAME'];
/* half width, half height, cut corner, the stone's three colours, size of the ball */
const R=[[64,54,12,'#f7a184','#b5482a','#5a1a0b',.74],[84,54,52,'#dca765','#8a5a22','#452a0c',.92],[64,60,34,'#ffffff','#a9b2ba','#525a63',.74],[86,56,28,'#ffd267','#e58a00','#7a3f00',.92],[94,54,50,'#f4fbff','#8fbcdc','#3f6785',.92],[88,58,12,'#86f0b4','#179150','#07401f',.92],[90,64,60,'#e6f9ff','#38b4ea','#0d5a82',.92],[74,58,32,'#c9bcff','#6a4bd0','#2b1870',.92],[86,58,24,'#ff9f91','#c22f26','#560f0a',.92],[90,60,34,'#8686d8','#26265a','#0a0a22',.92]];
const BACK={7:['M120 -26 L158.8 32.6 L226.5 51.4 L182.8 106.4 L185.8 176.6 L120 152 L54.2 176.6 L57.2 106.4 L13.5 51.4 L81.2 32.6 Z','#c9bcff'],8:['M36 112 C6 84 18 44 40 20 C40 40 50 46 56 44 C56 22 72 2 92 -8 C90 10 100 18 108 18 C108 2 116 -8 122 -16 C130 0 136 8 134 20 C142 16 150 4 150 -8 C170 6 184 24 184 44 C192 44 200 36 200 20 C222 44 234 84 204 112 Z','#ff8a3d'],9:['M120 -34 L136.4 5.6 L166.7 -24.7 L166.7 18.2 L206.3 1.7 L189.8 41.3 L232.7 41.3 L202.4 71.6 L242 88 L202.4 104.4 L232.7 134.7 L189.8 134.7 L206.3 174.3 L166.7 157.8 L166.7 200.7 L136.4 170.4 L120 210 L103.6 170.4 L73.3 200.7 L73.3 157.8 L33.7 174.3 L50.2 134.7 L7.3 134.7 L37.6 104.4 L-2 88 L37.6 71.6 L7.3 41.3 L50.2 41.3 L33.7 1.7 L73.3 18.2 L73.3 -24.7 L103.6 5.6 Z','#ffe27a']};
const I='#2e1d00',f=v=>+v.toFixed(1);let uid=0;
const oct=(w,h,c)=>{c=Math.min(c,h-2,w-2);return[[120-w+c,88-h],[120+w-c,88-h],[120+w,88-h+c],[120+w,88+h-c],[120+w-c,88+h],[120-w+c,88+h],[120-w,88+h-c],[120-w,88-h+c]]};
const P=a=>'M'+a.map(p=>f(p[0])+' '+f(p[1])).join(' L')+' Z';
const gem=(x,y,r)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#dff4ff" stroke="#4a3200" stroke-width="1.5"/><path d="M${f(x-r*.5)} ${f(y-r*.1)} L${f(x)} ${f(y-r*.65)} L${f(x+r*.35)} ${f(y-r*.25)} Z" fill="#ffffff"/>`;
/* diamonds spread evenly along the edge */
const along=(a,step)=>{const S=[];let L=0;a.forEach((p,i)=>{const q=a[(i+1)%a.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);S.push([p,q,l]);L+=l});const n=Math.round(L/step),o=[];for(let k=0;k<n;k++){let t=k*L/n;for(const[p,q,l]of S){if(t<=l){o.push([p[0]+(q[0]-p[0])*t/l,p[1]+(q[1]-p[1])*t/l]);break}t-=l}}return o};
const box=(k,crown)=>k>6?[-6,crown?-52:-38,252,crown?288:274]:crown?[14,-26,212,260]:[14,18,212,216];
function ring(k,wins,px){const[w,h,c,a,b,d,s]=R[k],small=px<=44,g='rg'+(++uid),crown=wins>=10,[vx,vy,vw,vh]=box(k,crown);let o='';
 if(BACK[k])o+=`<path d="${BACK[k][0]}" fill="${BACK[k][1]}" stroke="${I}" stroke-width="${small?10:6}" stroke-linejoin="round"/>`;
 if(crown){const y=88-h+8;o+=`<path d="M78 ${y} L64 ${y-42} L98 ${y-24} L120 ${y-62} L142 ${y-24} L176 ${y-42} L162 ${y} Z" fill="#ffe27a" stroke="${I}" stroke-width="${small?9:5}" stroke-linejoin="round"/>`+(small?'':gem(120,y-26,8)+gem(88,y-14,5)+gem(152,y-14,5))}
 o+=`<ellipse cx="120" cy="164" rx="60" ry="56" fill="none" stroke="${I}" stroke-width="${small?34:30}"/><ellipse cx="120" cy="164" rx="60" ry="56" fill="none" stroke="url(#${g}g)" stroke-width="20"/>`;
 if(!small)o+='<path d="M66 176 A56 52 0 0 0 100 212" fill="none" stroke="#fff3b8" stroke-width="4" stroke-linecap="round" opacity=".9"/>';
 const l=120-w+8;o+=`<path d="M${l} 100 L62 176 L94 140 Z M${240-l} 100 L178 176 L146 140 Z" fill="url(#${g}g)" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>`;
 if(wins>=5&&!small)for(const[x,y]of[[59,138],[64,153],[71,140]])o+=gem(x,y,5.5)+gem(240-x,y,5.5);
 o+=`<path d="${P(oct(w,h,c))}" fill="url(#${g}g)" stroke="${I}" stroke-width="${small?10:6}" stroke-linejoin="round"/>`;
 const e=oct(w-10.5,h-10,c*.86),st=oct(w-21,h-20,c*.7);
 if(!small)o+=wins>=3?along(e,18.4).map(p=>gem(p[0],p[1],6)).join(''):`<path d="${P(e)}" fill="none" stroke="#8a5f05" stroke-width="2"/>`;
 else if(wins>=3)o+=`<path d="${P(e)}" fill="none" stroke="#e8f7ff" stroke-width="8"/>`;
 if(!small)o+=`<path d="M${f(120-w+c+8)} ${88-h+7} H${f(120+w-c-10)}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="${wins>=3?0:.75}"/>`;
 o+=`<path d="${P(st)}" fill="url(#${g}s)" stroke="${I}" stroke-width="${small?7:4}" stroke-linejoin="round"/>`;
 if(!small){for(const p of st)o+=`<path d="M${f(p[0])} ${f(p[1])} L${f(p[0]+(p[0]<120?1:-1)*(p[0]===st[0][0]||p[0]===st[1][0]?15:17))} ${f(p[1]+(p[1]<88?1:-1)*(Math.abs(p[1]-88)>h-22?12:10))}" stroke="${a}" stroke-width="1.5" opacity=".7"/>`;o+=`<path d="M${f(st[0][0])} ${88-h+20} L${f(st[1][0])} ${88-h+20} L${f(st[1][0]-12)} ${88-h+32} L${f(st[0][0]+12)} ${88-h+32} Z" fill="#ffffff" opacity=".35"/>`}
 o+=`<g transform="translate(120 88) scale(${small?s*1.25:s})"><path d="M-44 0 C-30 -24 30 -24 44 0 C30 24 -30 24 -44 0 Z" fill="#8a4a1c" stroke="#3a1a06" stroke-width="5"/><path d="M-32 -10 C-28 -4 -28 4 -32 10 M32 -10 C28 -4 28 4 32 10" stroke="#fff" stroke-width="4" fill="none"/><path d="M-15 0 H15 M-10 -6 V6 M-3.3 -6 V6 M3.3 -6 V6 M10 -6 V6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>`;
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" height="${px}" width="${f(px*vw/vh)}"><defs><linearGradient id="${g}g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".4" stop-color="#f2c230"/><stop offset="1" stop-color="#9a6a05"/></linearGradient><linearGradient id="${g}s" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>${o}</svg>`}
function none(k,px){const[w,h,c]=R[k],[vx,vy,vw,vh]=box(k,false);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" height="${px}" width="${f(px*vw/vh)}"><g fill="#1b2745" stroke="#3d5488" stroke-width="5" stroke-linejoin="round">${BACK[k]?`<path d="${BACK[k][0]}"/>`:''}<path fill-rule="evenodd" d="M46 164 A74 66 0 1 0 194 164 A74 66 0 1 0 46 164 Z M72 164 A48 44 0 1 0 168 164 A48 44 0 1 0 72 164 Z"/><path d="${P(oct(w,h,c))}"/></g></svg>`}
return{NAMES,ring,none}})();
if(typeof module!=='undefined')module.exports=PPRINGS;
