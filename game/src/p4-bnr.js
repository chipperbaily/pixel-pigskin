/* ---------- THE RESULT BOX (v5.70, #413 merge 5): one box for a play's result in CLASSIC and NEW (it was a band painted on CLASSIC's canvas and a box over NEW's field).
   A DOM box (#n3bn) in the upper middle: the title, the sub line(s), PLAY DETAIL's lines (v1.98) and, when NEW holds the result, TAP FOR THE NEXT PLAY. It takes no taps itself. G.bn and its timer are
   unchanged. Not here: CASUAL's result that slides into the DOWN BOX (dbx.js; on NEW's 3D field, which covers that slide, it is shown here), the THEIR DRIVE and season cards (tdc) and, on the 2D field,
   the short title strip (tc, p4-play.js). ctl.js hides it under sheets, MENU and overlays. */
/* v6.09 (#630 2): a title in a team's color only where it reads on the dark box (4.5 to 1); else that team's second color, else white. MY TEAM's dark red was 1.7 to 1 */
const BNBG='#0b1917';
function bnInk(col){const h=/^#[0-9a-f]{6}$/i;if(!col)return'#fff';if(!h.test(col)||cRat(col,BNBG)>=4.5)return col;try{const t=[S?myC():null,G&&G.oc].find(t=>t&&t.c===col);if(t&&h.test(t.d||'')&&cRat(t.d,BNBG)>=4.5)return t.d}catch(e){quiet('p4-bnr:bnInk',e)}return'#fff'}
function bnHtml(b){const E=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let ls=b.sub?String(b.sub).split('\n'):[];
 if(b.wf&&ls.length){const[d,...m]=ls[0].split(' · ');b={...b,t:d};ls=(m.length?[m.join(' · ')]:[]).concat(ls.slice(1))}   /* v6.42 (#734): INCOMPLETE stands on the field; a box with more to say starts with the down */
 return `<b style="color:${E(bnInk(b.col))}">${E(b.t)}</b>`+ls.map((l,i)=>`<i class="${i?'n3bk':''}">${E(l)}</i>`).join('')+(b.dl||[]).map((l,i)=>`<i class="n3bd${i?'':' n3bk'}">${E(l)}</i>`).join('')+(b.n3h?'<i class="n3nx">TAP FOR THE NEXT PLAY</i>':'')}
let bnApp=null;
/* v5.93 (#597): the two choices, painted on PIXEL's canvas (drawOverlay), stand in the box over STADIUM's field; the same words */
const chText=()=>G.mode==='kickoff'?['KICKOFF','Kick deep = their ball at the 25   -   onside = one chance at your 46',chooseHint('DEEP','ONSIDE')]:G.mode==='patchoice'&&!GPL.on?['Extra point or two?','Kick = +1'+(kicksAuto()?'':' (you aim the kick)')+'   -   go for 2 = one play from the 2',chooseHint('KICK','GO FOR 2')]:null;
function bnBox(){try{const ap=bnApp||(bnApp=document.getElementById('app')),ch=GMD&&G&&ap.classList.contains('n3id')&&chText(),b=ch?{t:ch[0],sub:ch[1]+'\n'+ch[2],col:'#ffd400'}:GMD&&G&&G.mode==='banner'&&G.bn,on=!!(b&&!(b.pre>0)&&!b.tdc&&!b.ln&&b.t&&!(b.wf&&!b.n3h&&!b.dl)&&(ap.classList.contains('n3on')||!b.tc&&!b.slide));let e=document.getElementById('n3bn');
 if(!e){if(!on)return;e=document.createElement('div');e.id='n3bn';e.setAttribute('role','status');e.hidden=true;ap.appendChild(e)}
 if(on){const k=b.t+'|'+b.sub+'|'+(b.dl||[]).join('|')+'|'+b.col+'|'+(b.n3h?1:0);if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=bnHtml(b)}}if(e.hidden===on)e.hidden=!on}catch(e){quiet('p4-bnr:bnBox',e)}}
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
 cx.fillStyle=FPAL.turf;cx.beginPath();cx.moveTo(cxm-130,hor);cx.lineTo(cxm+130,hor);cx.lineTo(cxm+620,H);cx.lineTo(cxm-620,H);cx.closePath();cx.fill();
 cx.fillStyle='rgba(255,255,255,.35)';
 for(let i=1;i<=7;i++){const u=i/7,y=hor+u*u*(H-hor),hw=130+u*u*490;cx.fillRect(cxm-hw,y,hw*2,1+Math.floor(u*2))}
 const wpx=clamp(300-a.dist*3.6,70,220),barY=hor-8,upTop=barY-wpx*.4,pu=wpx/7;
 const figOn=drawKickLine(cxm),kk=cv.height/310,dc=figOn?(TX.setTransform(kk,0,0,kk,0,-50*kk),TX):cx; /* v2.39: the trajectory dots go on the top layer so the figures do not cover them */
 cx.fillStyle='#ffd400';cx.fillRect(cxm-wpx/2,barY,wpx,3);cx.fillRect(cxm-wpx/2-1,upTop,3,barY-upTop);cx.fillRect(cxm+wpx/2-1,upTop,3,barY-upTop);cx.fillRect(cxm-1,barY,3,hor+6-barY);
 const wd=a.wind,wl=Math.abs(wd)*7;
 {const al=a.al||0,tot=Math.round(Math.hypot(wd,al)*1.5);const wt=typeof windWords==='function'?windWords(wd,al):tot?'WIND '+tot+' MPH':'NO WIND',wz=rsz(8,11,kk);const ww=txw(wt,wz);rtx(wt,Math.min(W-110,W-10-ww/2),70,8,11,'#fff','center',kk)}   /* v4.40 (#98 3): the wind line never runs off the right edge */   /* v3.60: ONE wind line, from the same two numbers (the arrow shows the crosswind) */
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
  cx.fillStyle='#000';cx.fillRect(48,90,14,214);cx.fillStyle='#223';cx.fillRect(50,92,10,210);cx.fillStyle=full?'#ff4d4d':'#4ea3ff';cx.fillRect(50,302-f*210,10,f*210);txt('RUSH',55,318,6,full?'#ff6b6b':'#fff','center')}
 txt('POWER',31,84,6,'#fff','center');
 rtx((a.type==='xp'?'EXTRA POINT':'FIELD GOAL')+' - '+Math.round(a.dist)+' YD',W/2,76,10,11,'#ffd400','center',kk);
 if(a.dist>a.maxR)rtx('Out of range for your kicker!',W/2,100,7,11,'#ff6b6b','center',kk);
 if(!(TUT.on&&G.tut)){const L=HND.kick()||['Pull down from anywhere. Pull farther for more power.','Straight down aims straight; wind pushes the ball.','Green line = minimum. Let go to kick.'];rtx(L[0],W/2,FB-2,7,11,'#fff','center',kk);rtx(L[1],W/2,FB+14,7,11,'#b8c4dc','center',kk);rtx(L[2],W/2,FB+30,7,11,'#fff','center',kk)}   /* v3.72: power and aim in plain words */}   /* v3.46: one kick instruction during the guided drive */
const RBL={ok:false,w:0,h:0}; /* v2.73: the blank (no game) picture is already on the canvas */
/* v3.49 HIGHLIGHTS: during a replay the field is drawn from a copy of G made from the saved frame (hl.js hlG); the live G and the camera are put back after the draw */
function render(){if(HL.rp&&!HL.rp.nw&&G&&!DS.on&&!PS.on){const g0=G,c0=cam.x,r=HL.rp;try{G=hlG();cam.x=r.cam;render0();if(!r.pz)r.pz={z:1,fx:50,fy:20};const now=performance.now(),dt=r.pzt?Math.min(.1,(now-r.pzt)/1000):0;r.pzt=now;pcEase(r.pz,pcTarget(G),dt);pcApply(r.pz.z,r.pz.fx,r.pz.fy+(r.pz.ly||0))}catch(e){HL.err=String(e&&e.stack||e)}finally{G=g0;cam.x=c0}return}{const k=PXL.koG();if(k){const g0=G,c0=cam.x;try{G=k;cam.x=k.kx;render0();pcApply(1,50,20)}catch(e){quiet('p4-bnr:kickoff',e)}finally{G=g0;cam.x=c0}return}}render0();try{pcApply(cam.z,cam.fx,cam.fy+(cam.ly||0))}catch(e){quiet('p4-bnr:render',e)}}   /* v4.15: PLAY CAM zoom on the canvases, replays included (pcam.js) */
function render0(){
 cx=LOWX;
 if(PS.on){if(!G||G!==PS.g||!GMD||G.mode!=='park')parkEnd(false);else{let ok=true;try{parkShot()}catch(e){ok=false;PS.err=e;console.error(e);parkEnd(true)}if(ok)return}} /* v2.20: the park shot draws itself on #cbg and nothing else; leaving the game or an error ends it */
 const BQV=typeof bqOn==='function'&&bqOn();   /* v4.24: the behind-the-QB camera (bq.js) */
 wxTint();try{ambParkPre()}catch(e){quiet('p4-bnr:render0',e)}parkDraw(!!(GMD&&!DS.on&&G&&!(G.mode==='kickaim'&&G.ka)&&!BQV));try{ambParkPost()}catch(e){quiet('p4-bnr:render0',e)} /* v4.22: towers and tablet sticks on the park (amb.js). v2.19: the park behind the field (the picture is made lazily at the first game frame) */
 if(DS.on){RBL.ok=false;figClear();DSG.tick();return}
 if(n3Frame())return;   /* v5.45 (#353): a NEW game draws its 3D field instead (n3.js); with no game it frees the view */
 if(!G){figClear();if(!(RBL.ok&&RBL.w===cv.width&&RBL.h===cv.height)){cx.fillStyle='#101820';cx.fillRect(0,0,cv.width,cv.height);RBL.ok=true;RBL.w=cv.width;RBL.h=cv.height}return} /* v2.73: with no game the blank is painted once, not 60 times a second: a canvas that changes every frame kept the whole phone producing a full frame on every menu screen (HOME, hub, settings) */
 RBL.ok=false;
 if(G.mode==='kickaim'&&G.ka)figClear();
 if(G.mode==='kickaim'&&G.ka){ /* v2.06: the kick screen keeps its 640x360 art: its bottom 310 rows (the old HUD strip is gone) are scaled to the canvas height, and the sky and grass are drawn wider when the screen is wider */
  const k=cv.height/310,w0=W,h0=H;cx.save();cx.scale(k,k);cx.translate(0,-50);W=cv.width/k;H=cv.height/k+50;
  try{cx.fillStyle='#101820';cx.fillRect(0,50,W,H-50);drawKickAim()}finally{W=w0;H=h0;cx.restore()}return}
 if(BQV){const lo=LOWX;cx=lo;try{bqRender(lo)}finally{cx=lo;if(FX&&FIG.dirty)TX.restore()}return}
 const lo=LOWX;cx=lo;lo.save();lo.translate(0,-(FT-HR)); /* v2.10: HR extra rows above the band show the heads at the top sideline. v2.06: all the field drawing keeps its field coordinates (FT..FB); the canvas shows just that band */
 try{drawField();try{ambField()}catch(e){quiet('p4-bnr:render0',e)}rainDraw();try{snowDraw()}catch(e){quiet('p4-bnr:render0',e)}drawScene();drawOverlay()}finally{cx=lo;lo.restore();if(FX&&FIG.dirty)TX.restore()}}

