/* ---------- v6.51 (#778, Art; owner, Dec 29: "build it") THE BIG GAME FIELD in PIXEL ----------
   Drawing only (bigfield.js, PPBIG, is Art's one drawing for both engines). RANKED, KNOCKOUT and league games: a logo on both 25s and a stadium along the sidelines. Every game: white coaches boxes, the dotted line around the field, the extra point line, the kickoff X.
   One name: BGF.
     BGF.big()   {k: 'rk' | 'ko' | 'lg' | 'po' | 'fn', t: a league's letters} or null; GRIDIRON's view gets the same (n3m.js fld)      BGF.key()   what the baked field picture depends on
     BGF.bake(g)   the two logos into flBuild's picture, before rain, snow and night      BGF.marks()   the extra point lines and the X (drawField)      BGF.dots()   the dotted line behind the end lines, on the field canvas, after the stands
     BGF.bq(c, P)   logos, X and lines for BEHIND QB; P = bqP ---------- */
const BGF=(()=>{
const FW=160/3,K=(FB-FT)/FW,WH='rgba(255,255,255,.78)',V=.9*PPY/K;
let font=false,kB='',cB=null,kS='',cS=null,kD='',cD=null,kP='';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
/* "Iron Football League" = IFL; one word = its first three letters */
function letters(n){const w=String(n||'').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);return(w.length>1?w.slice(0,3).map(x=>x[0]).join(''):(w[0]||'LG').slice(0,3))}
function league(){const po=S.phase==='playoff',c=po&&S.std&&stdConsGi()===1,L=LG();if(!po||c||!L.po)return{k:'lg',t:letters(lgNameOf(S))};return{k:L.po.round>=lgCfg(L).rnd.length-1?'fn':'po',t:''}}
function big(){try{if(!G||G.online||G.trn||G.tut||DS.on||OL.on)return null;if(G.rk)return{k:'rk',t:''};if(G.ko)return{k:'ko',t:''};if(!S||!S.lg||S.sbx||G.exh||G.daily)return null;
 return G.bigF||(G.bigF=league())}catch(e){quiet('bgf:big',e);return null}}   /* kept in the game's own object, which replays copy: the week moves on while the final screen is up */
const col=()=>{const e=ezC();return[e.d,e.c]};
function bgKey(){const b=big();if(!b)return'';if(!font)try{font=document.fonts.check('20px "Press Start 2P"')}catch(e){font=true}return[b.k,b.t,...col(),font?1:0].join()}
function bgBadge(){const k=bgKey();if(!k)return null;if(kB!==k){const b=big(),c=col();kB=k;cB=PPBIG.badge({k:b.k,t:b.t,c:c[0],d:c[1],px:1})}return cB}
/* the left one on the far side, the right one on the near side, whichever way he drives */
function bake(g){const b=bgBadge();if(!b)return;g.save();g.imageSmoothingEnabled=true;for(const[x,y]of[[35,10.9],[85,29.1]])g.drawImage(b,x*PPY-24,Math.round(y*UNIT)-20,48,40);g.restore()}
function bgMarks(){if(!GMD)return;const y=Math.round(sy(20));cx.save();cx.fillStyle=cx.strokeStyle=WH;cx.lineWidth=2.4;for(const q of[PPBIG.TRY,100-PPBIG.TRY])cx.fillRect(Math.round(sx(q))-1,y-6,2,12);
 for(const q of[PPBIG.KICK,100-PPBIG.KICK]){const x=Math.round(sx(q));if(x<-9||x>W+9)continue;cx.beginPath();cx.moveTo(x-6,y-6);cx.lineTo(x+6,y+6);cx.moveTo(x+6,y-6);cx.lineTo(x-6,y+6);cx.stroke()}cx.restore()}
/* in the PARK the line stays inside the fence */
const DOT=[PPBIG.dots(3,1.5,2.75,.9,V),PPBIG.dots(3,2.7,3.75,.9,V)];
function dotsOn(g,y0){const o=Math.round(sx(0)),X=x=>o+(FLIP?-1:1)*Math.round((x-10)*PPY);   /* every piece moves by the same pixels when the camera does */
 g.fillStyle=WH;g.beginPath();for(const d of DOT[big()?1:0]){const a=X(d[0]),b=X(d[2]),x=Math.min(a,b);if(x>W+4||Math.max(a,b)<-4)continue;const c=Math.round(y0+d[1]*K),e=Math.round(y0+d[3]*K),v=a===b;g.rect(x-1,Math.min(c,e)-1,v?2:Math.abs(b-a)+2,v?Math.abs(e-c)+2:2)}g.fill()}
/* one path: where two pieces meet the white doesn't add up. Above the field only where the stand lies, or the top corner stays open */
function bgDots(){try{if(!GMD||!(sx(-13)>-4&&sx(-13)<W+4||sx(113)>-4&&sx(113)<W+4))return;cx.save();cx.beginPath();cx.rect(0,FT,W,FB-FT);for(const q of[-10,110]){const a=sx(q);cx.rect((q<0)!==FLIP?a-900:a,FT-HR,900,HR)}cx.clip();dotsOn(cx,FT);cx.restore()}catch(e){quiet('bgf:dots',e)}}
function bgStrip(){const st=big()?1:0,k=col()[0]+st;if(kS!==k){kS=k;cS=PPBIG.strip(PPY,K,col()[0],{depth:st?[2,3.2]:[1.7,2.2]})}return cS}
/* the stand along a sideline: Art's end stand turned, and its mirror image beside it, so it can repeat; from the wall on */
const Q=7,GR=20;
function side(){const c=EST.cols(),k=c.join();if(kD!==k){kD=k;const im=PPEND.paint(Q,Q,{c:c[0],d:c[1]}),cut=Math.round(4.1*Q);cD=mk(im.height*2,im.width-cut);const g=cD.getContext('2d');g.setTransform(0,1,1,0,0,-cut);g.drawImage(im,0,0);g.setTransform(0,1,-1,0,im.height*2,-cut);g.drawImage(im,0,0)}return cD}
/* the strips above and below the field are the park's canvas; y = the row of the far sideline */
function around(g,y){const w=g.canvas.width,h=g.canvas.height,lo=y+FB-FT;
 if(big()){const c=side(),n=c.width;g.fillStyle='#10182a';g.fillRect(0,0,w,y);g.fillRect(0,lo,w,h-lo);g.fillStyle='#2a6632';g.fillRect(0,y-GR-4,w,GR+4);g.fillRect(0,lo,w,GR+4);
  for(let x=((Math.round(sx(50))%n)+n)%n-n;x<w;x+=n){g.drawImage(c,x,lo+GR);g.save();g.translate(x,y-GR);g.scale(1,-1);g.drawImage(c,0,0);g.restore()}}
 const s=bgStrip(),a=Math.round(Math.min(sx(25),sx(75)));g.drawImage(s,a,lo);g.save();g.translate(a,y);g.scale(1,-1);g.drawImage(s,0,0);g.restore();dotsOn(g,y)}
{const p0=parkDraw;parkDraw=function(on){let n=0;try{if(on&&G){const k=bgKey()+'|'+col().join();if(k!==kP){kP=k;PK.key=''}}n=PK.draws}catch(e){quiet('bgf:park',e)}p0(on);
 try{if(on&&G&&BX&&PK.draws!==n){BX.save();BX.setTransform(1,0,0,1,0,0);BX.imageSmoothingEnabled=false;around(BX,PK.AB+HR);BX.restore()}}catch(e){quiet('bgf:park',e)}}}
/* BEHIND QB: the logo lies on the ground in thin rows, far to near */
function bq(c,P){try{const b=bgBadge(),N=20,w=5.6,h=4.7,l0=9.1*FW/40;
 if(b)for(const[yd,o]of[[25,-1],[75,1]]){const l=(FLIP?-o:o)*l0;for(let i=0;i<N;i++){const a=P(yd+h/2-h*i/N,l,0),z=P(yd+h/2-h*(i+1)/N,l,0);if(!a||!z)continue;const k=(a.k+z.k)/2;c.drawImage(b,0,i*400/N,480,400/N,z.x-w*k/2,a.y,w*k,z.y-a.y+.6)}}
 c.save();c.strokeStyle=WH;const ln=(x0,l1,x1,l2,t)=>{const a=P(x0,l1,0),z=P(x1,l2,0);if(!a||!z)return;c.lineWidth=Math.max(1,a.k*t);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(z.x,z.y);c.stroke()};
 for(const x of[PPBIG.TRY,100-PPBIG.TRY])ln(x,-1.2,x,1.2,.13);for(const x of[PPBIG.KICK,100-PPBIG.KICK]){ln(x-.7,-.8,x+.7,.8,.13);ln(x-.7,.8,x+.7,-.8,.13)}c.restore()}catch(e){quiet('bgf:bq',e)}}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{BGF})}catch(e){quiet('bgf:start',e)}});
return{big,key:bgKey,bake,marks:bgMarks,dots:bgDots,bq,letters}})();
