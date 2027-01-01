/* ===== v2.20: THE PARK SHOT =====
   A short zoomed-out look at the park (no players): once before the opening kickoff of a hand-played game and at each change of possession (when startMyDrive or the opponent drive begins a new drive).
   G.mode is 'park' for its length, so update() runs no clock and no play; the camera cam.x keeps easing exactly as before, and the shot is drawn from the LIVE cam.x, so it starts and ends on the normal game view.
   The zoom is the mock-up's: 12 px per yard (squeezed sideways, K .403) -> 3.8 (K 1) -> 1.35 px per yard (true proportions), ease out, hold, ease back (PARK_MS in all). It is drawn on the backdrop canvas #cbg (the field canvas #c and the figure layers are left empty),
   from pictures only: the scenery (PK.pic at the game scale, PKW for the whole park), the field (a picture of the whole game field with its lines and numbers, and a small turf picture with 1-pixel lines), blended by the zoom. Nothing is saved; leaving the game, a hidden page or any error ends it at once. */
const PARK_MS=1500,PARK_CUT=200,PARK_OUT=.4,PARK_HOLD=.2,PARK_RM=900; /* total length, the length of a cut-short ending, share of the time zooming out, share held, the still shot with reduced motion (ms) */
const PS={on:false,g:null,t:0,dur:0,then:null,cut:null,rm:false,prev:'banner',ready:false,runs:0,skips:0,cancels:0,frames:0,ms:0,max:0,bms:0,openG:null,fine:null,cf:null,fkey:'',fms:0,err:null};
function parkWant(){let on=true;try{on=pvIsOn()&&!presQuickOff('parkview')}catch(e){quiet('p4-play:parkWant',e)}   /* v4.31: PRESENTATION QUICK = no park shots, no final pull-out */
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
 try{if(G&&G.mode==='park')G.mode=(P.prev==='pbp'?'banner':P.prev)||'banner'}catch(e){quiet('p4-play:parkEnd',e)}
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
 while(w>tw||h>th){const nw=w>tw*2?Math.ceil(w/2):tw,nh=h>th*2?Math.ceil(h/2):th,c=document.createElement('canvas');c.width=nw;c.height=nh;const g=c.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){quiet('p4-play:parkShrink',e)}g.drawImage(s,0,0,w,h,0,0,nw,nh);s=c;w=nw;h=nh}
 return s}
/* the two field pictures of this game and look: PS.fine = the game's own field (turf, lines, numbers, end zone names, posts, no LOS or first-down lines) for all 120 yards at the game scale (1440 x FB rows, the field band is rows FT..FB);
   PS.cf = the whole field at 1.35 px per yard (the turf picture made smaller, plus the mock-up's 1-pixel lines) with a 10 pixel margin. Made again only when the look, the drive direction or a team changes. */
function parkField(){
 const look=flGet(),key=look+'|'+flMidGet()+(typeof seaKey==='function'?seaKey():'')+'|'+flEzGet()+'|'+(wxRain()?1:0)+'|'+(FLIP?1:0)+'|'+S.name+'|'+G.opp.name+'|'+(G.lv?1:0)+'|'+myC().c+'|'+myC().d+'|'+G.oc.c+'|'+G.oc.d+'|'+homeN()+'|'+BGF.key();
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
 if(fa>.004){B.save();B.globalAlpha=fa;B.imageSmoothingEnabled=ppy<11.99;try{B.imageSmoothingQuality='medium'}catch(e){quiet('p4-play:parkShot',e)}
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
  fieldNum(n,a0,sy(33.6),false,toGoal);fieldNum(n,a0,sy(6.4),true,toGoal)}   /* v6.51 (#778, the owner): in the middle between the hash marks and the sideline (was 36.5 and 3.5) */
 BGF.marks();
 /* hash marks: wide and tall, every yard on both rows; sideline ticks; 5-yard ticks a little longer */
 for(let x=Math.floor(cam.x);x<cam.x+VW+1;x++){if(x<0||x>100)continue;const X=Math.round(sx(x));
  cx.fillStyle='rgba(255,255,255,.78)';cx.fillRect(X-1,Math.round(sy(20-HASH_Y))-4,2,8);cx.fillRect(X-1,Math.round(sy(20+HASH_Y))-4,2,8);   /* v5.39: the hashes at 20 -/+ HASH_Y (p2.js), 45 ft from each sideline */
  const L=x%5===0?9:5;cx.fillStyle='rgba(255,255,255,.7)';cx.fillRect(X-1,FT,2,L);cx.fillRect(X-1,FB-L,2,L)}
 cx.fillStyle='#fff';cx.fillRect(sx(0)-2,FT,4,FB-FT);cx.fillRect(sx(100)-2,FT,4,FB-FT);
 if(GMD){cx.fillRect(0,FT,W,3);cx.fillRect(0,FB-3,W,3)}else{cx.fillRect(0,FT-1,W,3);cx.fillRect(0,FB-1,W,3)} /* v2.06: the sidelines sit on the very edges of the field area */
 /* midfield logo */
 if(flMidGet()===3){const mx=Math.round(sx(50)),my=Math.round(sy(20));if(mx>-60&&mx<W+60){cx.save();cx.translate(mx,my);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,34,0,6.283);cx.stroke();
   cx.fillStyle='rgba(255,255,255,.32)';cx.beginPath();for(let i=0;i<10;i++){const r=i%2?7:17,t=-Math.PI/2+i*Math.PI/5;cx.lineTo(Math.cos(t)*r,Math.sin(t)*r)}cx.closePath();cx.fill();cx.restore()}}
 /* team names in the end zones, bigger */
 for(const[x,n,c]of flEzGet()===6?[]:[[-5,homeN(),ezC().c],[105,homeN(),ezC().c]]){   /* v5.08 (#226): both end zones carry the home team's name */cx.save();cx.translate(sx(x),sy(20));cx.rotate(-Math.PI/2);txt(n,0,6,Math.max(8,Math.min(14,Math.floor((FB-FT-24)/Math.max(1,String(n).length)))),c,'center',true);cx.restore()}   /* v4.40 (#98 4): a long team name shrinks to fit its end zone */
 /* goal posts and pylons, in front of the stands (est.js) */
 EST.field();BGF.dots();flPosts();
 for(const px of[0,100])for(const py of[FT,FB]){const a=Math.round(sx(px));cx.fillStyle='#ff7a1a';cx.fillRect(a-3,py-3,6,6);cx.fillStyle='#ffd0a0';cx.fillRect(a-3,py-3,6,2)}
 if(G.mode!=='over'&&!(typeof PGS!=='undefined'&&PGS.on)){cx.fillStyle=FPAL.los;cx.fillRect(sx(G.los)-1,FT,2,FB-FT);if(G.fd<100){cx.fillStyle=FPAL.fd;cx.fillRect(sx(G.fd)-1,FT,2,FB-FT)}}}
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
 const fs=FLIP?-1:1,live=G.mode==='live'&&G.play&&G.play.phase!=='done'||G.mode==='presnap'&&!!e.pmv,mv=PXL.legs(e,live),X=sx(e.x),Y=sy(e.y),x=Math.round(X),y=Math.round(Y);if(x+fs*mv.ox*PPY<-30||x+fs*mv.ox*PPY>W+30)return;   /* PXL: on or off the screen where he is drawn */
 /* v1.60: the pose clocks run on drawing time so a tackle plays out during the banner too */
 if(e.fall!=null)e.fall+=ANIM_DT;if(e.dive!=null)e.dive+=ANIM_DT;if(e.miss!=null){e.miss+=ANIM_DT;if(e.miss>.5)e.miss=null}
 const down=e.fall!=null||e.dive!=null;
 const sp=Math.abs(e.vx)+Math.abs(e.vy);let fr=0; /* v1.59: the stride rate follows the player's speed. v1.60: only while the play is live, so everyone stands when it ends. v2.18: the cycle has 8 frames (it had 4) over the same stride time, so fr is 1 to 8 */
 const lg=PXL.on.legs,ms=PXL.miss(e);let dr=false;
 if(lg){if(mv.run&&!down&&ms==null){dr=PXL.drop(e,live,mv);fr=1+((Math.floor((dr?-mv.st*1.6:mv.st)*2)%8)+8)%8}}   /* PXL: his legs go by how he really moves */
 else if(sp>1&&live&&!down&&e.miss==null){e.rp=(e.rp==null?(e.ph||0)*4:e.rp)+ANIM_DT*sp*1.1;fr=1+Math.floor(e.rp*2)%8}
 let jump=0;if(e.pick!=null){e.pick+=ANIM_DT;if(e.pick>.55)e.pick=null;else jump=PPSPR.jump(e.pick)} /* v1.88: the interceptor jumps for the ball */
 if(e.lock&&live&&!down){e.rp=(e.rp==null?(e.ph||0)*4:e.rp)+ANIM_DT*9;fr=1+Math.floor(e.rp*2)%8} /* v1.87: a locked lineman and rusher drive their legs */
 let f=e.fc||(e.side==='me'?1:-1);if(Math.abs(e.vx)>.8)f=e.vx>0?1:-1;
 /* v1.60: tackled runner falls away from the tackler, tacklers dive at him, a missed tackle is a short lunge */
 /* v5.59 (#393): the lean numbers live in sprites.js (PPSPR.lean), shared with the SPRITES view */
 const L=e.fall!=null?PPSPR.lean('fall',PXL.fall(e),e.fdir,fs):e.dive!=null?(f=e.ddir,PPSPR.lean('dive',e.dive,e.ddir,fs)):ms!=null?(f=e.mdir,PPSPR.lean('miss',ms,e.mdir,fs)):e.lock&&live?(f=e.ldir,PPSPR.lean('lock',G.t*11+(e.ph||0),e.ldir,fs)):null,ang=L?L.ang:0,ox=L?L.ox:0;
 let face=FLIP?-f:f;
 if(FX){ /* v2.18: the figure: a pre-drawn bitmap at the screen's own resolution (see ps.js), put on the figure layer at a device-pixel position */
  const R=FIG.R,oy=FT-HR,run0=fr>0&&!dr,px=PXL.pose(e,live,fr),pose=px?px:dr?'drop'+(fr-1):run0?'run':e.fall!=null?'stand':(e.dive!=null||ms!=null)?'ready':figStance(e),run=pose==='run';face=PXL.turn(e,px,face);const fb=PXL.round(e,pose,(fr-1)/8),b=fb||figBmp(e,pose,run?(fr-1)/8:0,face);
  let src=null;const cox=(FLIP?-1:1)*(mv.ox+(mv.ap||0))*PPY,coy=mv.oy*UNIT;if(e.hit>0){src=hitTint(b);if(ANIM_DT>0)e.hit--} /* v2.40: the white flash */
  PPSPR.player(FX,(X+cox)/PXM,(Y+coy-oy)/PXM,R*PXM,{b,ang,ox,jump:(jump+(mv.hop||0))/PXM,alpha:e.stun>0&&!PXL.on.miss?.55:null,src});PXL.drawn(e,{fb,x:X+cox,y:Y+coy,pose,ph:run?(fr-1)/8:0,face,ang,ox,jump:jump+(mv.hop||0)})}   /* v5.59 (#393): shadow + figure drawn by sprites.js */
 if(opt&&opt.ring&&!down){cx.strokeStyle=opt.ring;cx.lineWidth=1.5;cx.strokeRect(x-10,y-26,21,29)} /* v2.18: the ring and the number sit on the top layer, a little larger for the 115% figures */
 if(opt&&opt.n&&!down){const z=rsz(7,10);rstrip(''+opt.n,x,y-28,z,'center');txt(''+opt.n,x,y-28,z,opt.nc||'#fff','center',false)}}
/* v2.18: the ball is drawn smooth on the figure layer (over the players), in game units */
function drawBall(b){
 const x=sx(b.x),y=sy(b.y);
 if(!FX)return;if(PXL.ball())return;
 figUnits();TRL.draw(FX,q=>({x:sx(q.x),y:sy(q.y)-3-q.z*5,w:2.4}));PPSPR.ball(FX,x,y,b.z||0);   /* v5.59 (#393): sprites.js */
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
const RC=FPAL.route;   /* v5.03: the receivers' colours live in PAL (p1.js) */
/* v2.09 (UI step 7): the same five receiver colors, lightened where they measured under 3:1 on the real turf (#2e7d32 / #2a7030): blue #4ea3ff 1.95 -> #a8d0ff 3.21, pink #ff7ad9 2.21 -> #ffb8f0 3.26, purple #c792ff 2.19 -> #dcc4ff 3.27 (worst stripe). Used on the game field only; the play designer and CALL A PLAY keep RC. */
const RCG=FPAL.routeField;
function drawQpArrow(alpha){try{const qp=G.qp,q=G.qb;if(!qp||!q||G.mode!=='presnap')return;const s=qp.s>0?1:-1,pts=[{x:q.x,y:q.y}];   /* v4.94 (#211): the ROLL / BOOT QB path, dashed white, before the snap (p2.js qpPath / qpSnap) */
 if(qp.k==='boot')pts.push({x:q.x-.5,y:q.y-s*BOOT.step});pts.push({x:G.los-ROLL.depth,y:clamp(q.y+s*(2*OL_SP+ROLL.wide),1,39)});
 cx.save();cx.globalAlpha=alpha;cx.setLineDash([4,4]);cx.beginPath();pts.forEach((p,k)=>k?cx.lineTo(sx(p.x),sy(p.y)-3):cx.moveTo(sx(p.x),sy(p.y)-3));cx.strokeStyle='rgba(8,14,10,.55)';cx.lineWidth=4;cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();cx.setLineDash([]);
 const e=pts[pts.length-1],f=pts[pts.length-2],a=Math.atan2(sy(e.y)-sy(f.y),sx(e.x)-sx(f.x)),ex=sx(e.x),ey=sy(e.y)-3;cx.fillStyle='#fff';cx.beginPath();cx.moveTo(ex+Math.cos(a)*7,ey+Math.sin(a)*7);cx.lineTo(ex+Math.cos(a+2.4)*6,ey+Math.sin(a+2.4)*6);cx.lineTo(ex+Math.cos(a-2.4)*6,ey+Math.sin(a-2.4)*6);cx.closePath();cx.fill();cx.restore()}catch(e){quiet('p4-play:drawQpArrow',e)}}
function drawRoutes(alpha,live,thin){
 drawQpArrow(alpha);
 G.recs.forEach((r,i)=>{
  const pts=[{x:r.x,y:r.y}];for(let k=live?r.pi:0;k<r.path.length;k++)pts.push(r.path[k]);
  if(r.cont){const a=pts[pts.length-1],b=pts.length>1?pts[pts.length-2]:{x:a.x-1,y:a.y};const ux=a.x-b.x,uy=a.y-b.y,L=Math.hypot(ux,uy)||1;pts.push({x:a.x+ux/L*5,y:clamp(a.y+uy/L*5,1,39)})}
  if(rtEnd()!=null)for(const q of pts)if(q.x>RT_IN&&q!==pts[0])q.x=RT_IN;   /* #706: a read on the field (ors.js) draws no farther than he runs */
  if(pts.length<2)return;
  const col=r.route==='run'?FPAL.run:r.hot?FPAL.hot:RCG[i];   /* v4.09: a HOT receiver's line is orange */   /* v3.20: the run arrow is the RUN box yellow */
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
/* v5.93 (#585) PULL SENSITIVITY 1 to 10 (SETTINGS > PLAY, touch): 5 = as always, 1 = half as far for the same pull, 10 = 1.6 times. A weaker pull may be longer, so the longest throw stays the same; the cancel zone doesn't change. The pack uses the same factor (n3Ctx sens) */
const pullSens=()=>{try{const v=+setGet('pullsens');return v>=1&&v<=10?v:5}catch(e){return 5}},pullF=()=>{const n=pullSens();return n<=5?.5+.125*(n-1):1+.12*(n-5)},pullMax=()=>140/pullF();
function aimSpot(dx,dy){
 const f=pullF();dx*=f;dy*=f;const q=G.qb,px=sx(q.x)-dx*3.4,py=sy(q.y)-dy*1.5;
 return{x:FLIP?cam.x+(W-px)/PPY:px/PPY+cam.x,y:(py-FT)/UNIT}}
function aimLanding(dx,dy){const s=aimSpot(dx,dy);return aimPoint(s.x,s.y)}   /* v5.11 (#229): the throw's own aim rule (p2.js aimPoint); .away = past the sideline, a throw-away */
/* v2.46: letting go within about 30 CSS px of where the finger went down throws nothing (it was 14 drawing units) */
function cancelR(){return 30/cssK()}
function drawAim(){
 const p=G.play;if(!p)return;
 if(p.phase==='air'&&p.land){const L=p.land,pu=1+Math.sin(G.t*14)*.12;cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=1.5;cx.beginPath();cx.ellipse(sx(L.x),sy(L.y),catchR()*PPY*pu,catchR()*UNIT*pu,0,0,6.283);cx.stroke();return}
 const a=ctrl.aim;if(!a||p.phase!=='back')return;
 const dx=a.cx-a.px,dy=a.cy-a.py,q=G.qb,qx=sx(q.x),qy=sy(q.y)-6;
 if(Math.hypot(dx,dy)<cancelR()){cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.beginPath();cx.arc(qx,qy,Math.max(9,16/cssK()),0,6.283);cx.stroke();rtx('LET GO HERE TO CANCEL',qx,qy-Math.max(9,16/cssK())-5,6,11,'#fff','center');return} /* v2.46: no arc and no ring inside the cancel zone */
 cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=2;cx.beginPath();cx.moveTo(qx,qy);cx.lineTo(qx+dx,qy+dy);cx.stroke();
 const{L,r:man}=PAM.aim(a,dx,dy),d=Math.max(1,Math.hypot(L.x-q.x,L.y-q.y)),lx=sx(L.x),rv=catchR()*UNIT,ly=L.away?(L.y<20?FT+rv:FB-rv):sy(L.y); const fl=floatF(L.x);   /* v5.11 (#229 3): a throw-away's ring is pinned just inside its sideline, so it stays on screen (3 yd out is under the scoreboard or off the bottom) */
 cx.fillStyle='#fff';for(let i=1;i<=22;i++){const u=i/22,x=qx+(lx-qx)*u,y=qy+(ly-qy)*u-Math.sin(Math.PI*u)*(.1*d+1)*5*(1+.9*fl);cx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}
 /* v5.11 (#229 3): past the sideline (L.away) the ring is grey and dashed with THROW AWAY; in the strip where a catch is ruled out (L.oob) it is grey */
 cx.strokeStyle=L.away||L.oob?'#a8a8a8':'#ffd400';cx.lineWidth=2;if(L.away)cx.setLineDash([4,3]);cx.beginPath();cx.ellipse(lx,ly,catchR()*PPY,catchR()*UNIT,0,0,6.283);cx.stroke();cx.setLineDash([]);if(!L.away)BLT.tag(rtx,lx,ly-rv-4,W);
 if(L.away){rtx('THROW AWAY',lx,ly+(L.y<20?rv+12:-(rv+26)),6,11,'#fff','center');return}   /* above a bottom ring, clear of the bottom-right buttons */
 if(man){PAM.ring(cx,sx(man.x),sy(man.y)-12,15,20);return}   /* v6.52 (#785): the man who gets it */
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
 if(OL.on&&sd&&ts>0&&(hnText("THEY'VE SEEN 2 RUNS "+sd+': WATCH FOR A SLANT',sz,'#fff',ts,cs)||hnText('2 RUNS '+sd+': SLANT?',sz,'#fff',ts,cs)))HNB.tend=true}
function drawSnapHints(){
 drawGaps();try{drawRunRead()}catch(e){quiet('p4-play:drawSnapHints',e)}
 const pu=1+Math.sin(G.t*6)*.15,ps=hnStr('pre'),d=FLIP?1:-1; /* v1.79: the boxes always pulse; the PASS and RUN words fade with the pre-snap tip and never sit on another player or the ball */
 if(!G.rn&&styShows('oneTarget')){const x=Math.round(sx(G.qb.x)),y=Math.round(sy(G.qb.y))-6,r=15+Math.sin(G.t*4)*2.5;cx.save();cx.strokeStyle='#ffd400';cx.lineWidth=2;cx.globalAlpha=.55+Math.sin(G.t*4)*.25;cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);cx.stroke();cx.globalAlpha=.18;cx.fillStyle='#ffd400';cx.fill();cx.restore();return}   /* v4.93 (#206 C): CASUAL: one target, the QB with a soft pulse; no RB box, no PASS / RUN words (RUN is the button) */
 for(const[e,l,bc,ba]of G.rn?[[(G.rn.c<0?G.qb:G.recs[G.rn.c]),'RUN','#ffd400',1]]:rbBack()?[[G.qb,'PASS','#fff',.85],[G.recs[3],'RUN','#ffd400',1]]:[[G.qb,'PASS','#fff',.85]]){   /* v3.62: no RUN box for a wide RB */   /* v3.20: a RUN play shows only the RUN box, on its carrier */const x=Math.round(sx(e.x)),y=Math.round(sy(e.y));
  cx.strokeStyle=bc;cx.lineWidth=1.5;cx.globalAlpha=ba;cx.strokeRect(x-11*pu,y-26*pu,22*pu,31*pu);cx.globalAlpha=1;hnText(l,rsz(6,11),bc,ps,[[x,y+14,'center'],[x+d*14,y+2,d>0?'left':'right'],[x-d*14,y+2,d>0?'right':'left']],e)}}
function drawScene(){
 if(typeof PGS!=='undefined'&&PGS.on){const lay=figBegin();if(lay)cx=TX;pgsScene();return}   /* v4.29: the pregame show is drawn with the real players (amb.js) */
 const mc=G.dfo?G.oc:myC(),oc=G.dfo?myC():G.oc,p=G.play; /* v2.58: DEFENSE ONLY: the ball is the opponent's, the defense wears my colors */
 const all=[];
 for(const e of G.ol)all.push([e,mc.c,mc.d]);all.push([G.qb,mc.c,mc.d]);
 const air=p&&(p.phase==='back'||p.phase==='air');
 const showN=!G.dfo&&(air||G.mode==='presnap');
 G.recs.forEach((r,i)=>{const o={};if(showN){const gl=typeof gpLabel==='function'?gpLabel(i):null;o.n=gl?gl[0]:r.n;o.nc=gl?gl[1]:RCG[i]}   /* v4.71 (#147): controller button letters over the receivers */
  if(air&&!G.dfo){let dd=99;for(const d of G.defs)dd=Math.min(dd,dst(d,r));o.ring=dd>3?'#4ee08a':dd>1.8?'#ffd400':'#ff6b6b'}
  if(p&&p.runner===r&&p.phase==='run')o.ring='#fff';all.push([r,mc.c,mc.d,o])});
 for(const d of G.defs)all.push([d,oc.c,oc.d,p&&p.ret&&p.ret.car===d&&p.phase==='ret'?{ring:'#ff6b6b'}:undefined]);
 for(const e of PXL.extra())all.push([e,oc.c,oc.d]);
 all.sort((a,b)=>(a[0].y+(a[0].fall!=null?.6:0))-(b[0].y+(b[0].fall!=null?.6:0))); /* v1.60: the tackled player is drawn on top of his tacklers */
 if(G.lvPre&&G.dfOv)drawDefOv(); /* t3: the defense phone's own call, pre-snap */
 if(G.dfo){}else if(G.mode==='presnap'){if(cdSrc()!=='RND')EST.clip(()=>drawRoutes(.85,false,true))}else if(p&&p.phase==='back')EST.clip(()=>drawRoutes(.85,true));else if(p&&p.phase==='air')EST.clip(()=>drawRoutes(.35,true));   /* v4.28: .5/.6/.25 -> .85/.85/.35 (owner: a little brighter) */ /* v2.58: a defense does not see the offense's routes */
 /* v2.18: three layers. The field and the routes are on #c (low resolution, as before); the players, the ball and the aim marks go on the figure layer #cfg (screen resolution); rings, numbers, bars, hints and every banner go on the top layer #ctp, so a banner still dims the players. cx points at the top layer from here until render() puts it back. */
 const low=cx,lay=figBegin();
 if(lay)cx=TX;
 try{
  PXL.start();for(const a of all)drawP(a[0],a[1],a[2],a[3]);
  if(p&&p.phase==='back'){const q=G.qb,x=sx(q.x),y=sy(q.y)-33;cx.fillStyle='#000';cx.fillRect(x-12,y,24,4);const kb=PIQ.bar(p);cx.fillStyle=kb>.7?'#ff4040':'#ffd400';cx.fillRect(x-11,y+1,22*kb,2)}
  if(lay){drawBall(curBall());cx=FX;figUnits();try{drawAim()}finally{cx=TX;FX.setTransform(1,0,0,1,0,0)}}else{cx=low;drawAim();cx=low}
  if(G.mode==='live'&&p&&p.opt&&!p.opt.done){try{optDrawMesh()}catch(e){quiet('p4-play:drawScene',e)}}
  if(G.mode==='presnap'&&!G.dfo)drawSnapHints()
 }catch(err){cx=low;if(lay)TX.restore();throw err}}
let OVR=0;
/* PIXEL IQ: the quick word, on a dark strip under the man (the big word INCOMPLETE stands above), and a ring round the man it is about */
/* v7.02: where a man stands on the screen, also with CAMERA BEHIND QB (bq.js); k = how big he is beside the side view's men */
function iqAt(e){if(!bqOn())return{x:sx(e.x),y:sy(e.y),k:1};const a=bqP(e.x,bqLat(e.y),1);return a?{x:a.x,y:a.y+FT-HR+8,k:clamp(a.k*2/30,.7,2.2)}:null}
function iqWord(f){const e=f.d||f,A=iqAt(e);if(!A)return;const x=A.x,y=A.y,z=rsz(7,11),w=txw(f.t,z)+8,X=Math.max(w/2+2,Math.min(W-w/2-2,x)),Y=y+z+8;if(f.d){cx.strokeStyle='#ffe27a';cx.lineWidth=1.5;cx.beginPath();cx.ellipse(x,y-8,12,15,0,0,7);cx.stroke()}
 cx.fillStyle='rgba(8,12,24,.86)';cx.fillRect(X-w/2,Y-z-2,w,z+6);txt(f.t,X,Y,z,f.c,'center')}
/* PIXEL IQ: the blitz, so that a sack is never a surprise (iq.js, PIQ.warn: 0 nothing; 1 FLASH, only that something looks like it is coming: a ! blinks over the QB before the snap, and he flashes red for a moment when a blitz is on, not who and not what to do (the owner, Dec 31, 4:25 PM: 'a lighter hint ... just a warning flash'); 2 SHOW ME: a ! over each man at the line who may come, then a red ring round the one who comes and a green one round the man to throw to) */
function iqWarn(){const p=G.play,z=rsz(7,11),ring=(e,c,t,up)=>{const A=iqAt(e);if(!A)return;const x=A.x,y=A.y,k=1+Math.sin((p?p.t:0)*14)*.12;cx.strokeStyle=c;cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y-8,13*k,16*k,0,0,7);cx.stroke();const w=txw(t,z)+8,X=Math.max(w/2+2,Math.min(W-w/2-2,x)),Y=up?y-28:y+z+8;cx.fillStyle='rgba(8,12,24,.86)';cx.fillRect(X-w/2,Y-z-2,w,z+6);txt(t,X,Y,z,c,'center')};
 const mark=(x,y)=>{const n=Math.max(12,z+4);cx.fillStyle='#ff8a3d';cx.fillRect(x-n/2,y-n/2-1,n,n+2);txt('!',x,y+n/2-1,n-1,'#101418','center')};
 if(!PIQ.on||!PIQ.rush||!PIQ.warn||G.dfo||G.poss==='opp')return;
 if(PIQ.warn===1){const q=G.qb;if(!q)return;if(G.mode==='presnap'){if(PIQ.shows().length&&(performance.now()%900)<520){const A=iqAt(q);if(A)mark(A.x+(bqOn()?-34*A.k:FLIP?24:-24),A.y-4)}}else if(G.mode==='live'&&p&&p.phase==='back'&&p.hot&&p.t<.75&&(p.t%.25)<.16){cx.strokeStyle='#ff5a4f';cx.lineWidth=3;cx.beginPath();const A=iqAt(q);if(A){cx.ellipse(A.x,A.y-8,17*A.k,20*A.k,0,0,7);cx.stroke()}}return}
 if(G.mode==='presnap'){for(const d of PIQ.shows()){const A=iqAt(d);if(A)bqOn()?mark(A.x,A.y-30*A.k):mark(A.x+(FLIP?-17:17),A.y-7)}return}
 /* he showed it and doesn't come: SHOW ME says so for a second (the owner, Dec 31, 4:58 PM: 'will you still hint in the fake case?'); FLASH says nothing, no red flash is the answer */
 if(G.mode==='live'&&p&&p.phase==='back'&&p.t>.25&&p.t<1.3&&p.shw)for(const d of p.shw)ring(d,'#c9d3dc','FAKE',0);
 if(G.mode!=='live'||!p||p.phase!=='back'||!p.hot||p.t<.15)return;ring(p.hot.d,'#ff6b6b','BLITZ',0);if(p.ctr)ring(p.ctr,'#4ee08a','THROW',1)}
function drawOverlay(){
 HNX=[];OVR=0;
 if(G.mode==='kickoff'){cx.fillStyle='rgba(6,10,20,.85)';cx.fillRect(0,110,W,100);txt('KICKOFF',W/2,150,16,'#ffd400','center');txt('Kick deep = their ball at the 25   -   onside = one chance at your 46',W/2,180,7,'#b8c4dc','center');txt(chooseHint('DEEP','ONSIDE'),W/2,200,10,'#ffd400','center')}   /* v4.73 (#155): a tap anywhere opens the choice */
 if(G.mode==='patchoice'&&!GPL.on){cx.fillStyle='rgba(6,10,20,.85)';cx.fillRect(0,110,W,100);txt('Extra point or two?',W/2,150,16,'#ffd400','center');txt('Kick = +1'+(kicksAuto()?'':' (you aim the kick)')+'   -   go for 2 = one play from the 2',W/2,180,7,'#b8c4dc','center');txt(chooseHint('KICK','GO FOR 2'),W/2,200,10,'#ffd400','center')}   /* v4.73 (#155): '(you aim the kick)' only with KICKS AIM */   /* v4.40 (#98 5): not while the PLAYS sheet asks the same question */
 const p=G.play;let h='',hs=0;const yb=GMD?FB-6-GI.b:FB-6;let ys=GMD?[yb,FT+22]:[FB+16,FB-6,FT+22]; /* v1.79: every field tip fades with use (see hp.js) and picks a line that is clear of the QB, the receivers and the ball */
 if(G.dfo){if(G.mode==='presnap'){h=gpPad()&&GP.last?['After the snap the left stick moves your man.','STICK MOVES YOUR MAN']:['Tap a defender to steer him. Hold a finger down to run him.','TAP A DEFENDER TO STEER HIM'];hs=1;ys=[yb,FT+22]}}
 else if(G.mode==='live'&&p&&G.scrTipP===p&&p.phase==='back'){h=['OTHER THUMB: TAP = BULLET, HOLD = MOVE','OTHER THUMB: TAP = BULLET'];hs=1;ys=[yb,FT+22]}   /* v4.95 (#212): CASUAL's one scramble tip, first pass snap of a game on a touch screen (qsui.js) */
 else if(G.mode==='presnap'){ys=[yb,FT+22];if(G.down===4){h=G.daily&&G.daily.c.k==='RZ'?['4th down: only a touchdown counts','4th: a touchdown counts']:styShows('downBox')?['4th down: tap PLAY CALL to kick, or go for it','4th: PLAY CALL to kick, or go']:['4th down: tap PLAY CALL to kick, or go for it','4th: PLAY CALL to kick, or go'];hs=hnStr('fourth')}else if(G.rn){h=gapShow()?['Tap a gap to pick the hole, then the run box.','Pick a gap, then run.']:['Tap the run box to run the play.','Tap the run box.'];hs=hnStr('pre')}   /* v3.69 */else if(!rbBack()){h=['Drag the QB back to pass. The numbers are your receivers: tap one to throw to him'+(keyOn()?' (OR PRESS 1-5).':'.'),'Drag QB = pass. Tap a number = throw.'];hs=hnStr('pre')}else if(styShows('runBtn')){h=['Drag the QB back to pass, or tap RUN.','Drag QB = pass. RUN = run.'];hs=hnStr('pre')}else{h=['Drag the QB back to pass. Tap the RB to run.','Drag QB = pass. Tap RB = run.'];hs=hnStr('pre')}if(G.down!==4&&typeof dbxHintOff==='function'&&dbxHintOff())h=null}   /* v4.91 (#206 A): CASUAL: the how-to line until one good play, then only after a mistake */
 /* v2.34: no tip is drawn from the snap until the next pre-snap (the aim and steer tips of v1.79 are gone; the pre-snap tip says how); HNL and the counters in hp.js stay as they were */
 try{if(G.mode==='presnap'&&!G.dfo&&G.tlD&&styShows('firstTips')&&!(typeof gpKick==='function'&&gpKick())){const d=G.tlD;txt('!',sx(d.x),sy(d.y)-16,12,'#ff8a3d','center')}}catch(e){quiet('p4-play:drawOverlay',e)}   /* v4.12: CASUAL only: a ! over the defender showing blitz (tl.js) */
 try{if(G.mode==='presnap'&&!G.dfo&&G.chD&&styShows('firstTips')){const K=G.chk==='S'?'pixelPigskin.chtip':G.chk==='L'?'pixelPigskin.chtipl':'pixelPigskin.chtipc';for(const d of G.chLB||[G.chD])txt('!',sx(d.x),sy(d.y)-16,12,'#ffd400','center');
    if(G.chTp||lsGet(K)!=='1'){if(!G.chTp){INP.chTold();lsSet(K,'1')}h=G.chk==='S'?'Safety cheating up: take a shot deep.':G.chk==='L'?'Linebackers crowding the line: try play-action.':'Corner cheating inside: throw outside or go deep on him.'}}}catch(e){quiet('p4-play:drawOverlay',e)}   /* v4.02: CASUAL only: a ! over the cheater and a one-time tip for each kind */
 if(typeof roField==='function')roField();
 try{iqWarn()}catch(e){quiet('p4-play:iqWarn',e)}
 if(typeof orsDraw==='function')orsDraw();if(typeof motPath==='function')motPath();   /* v4.49: the motion man's dotted path (mot-ui.js) */   /* v4.45: the TIP line (mq.js) */   /* v4.09: the one-time HOT tip */   /* v4.04: CASUAL: the read order over the receivers, fading after a second */
 if(h&&Array.isArray(h)&&G.mode==='presnap')h=HND.tip()||h;
 if(h&&typeof bqOn==='function'&&bqOn()&&Array.isArray(h))h=h.map(t=>String(t).replace('Drag the QB back to pass','Drag down from the QB to throw').replace('Drag QB = pass','Drag down from QB = throw').replace('Tap the RB to run.','Tap the RB, swipe left/right to steer.').replace('Tap RB = run.','Tap RB, swipe to steer.'));   /* v5.00 (#207): BEHIND QB: the tips name this view's directions */
 if(TUT.on&&tuWait()||QPX.quizOn())h='';   /* v3.40: a guided step shows its own line in the tip's place */
 if(h&&!G.lv){const A=GMD?hintArea():{c:W/2,w:W},z=rsz(7,11);let t=h[0];if(txw(t,z)>A.w)t=h[1]; /* v2.46: at least 11 CSS px tall on a dark strip; when the room is narrow the SHORTER words are used, not a smaller size */
  hnText(t,txw(t,z)>A.w?Math.max(6,Math.floor(z*A.w/txw(t,z))):z,'#fff',hs,ys.map(y=>[A.c,y,'center']))}
 /* v2.56: THEY NOTICE HOW YOU PLAY: one line when the lean is strong (df.js memLean). Drawn after the how-to tip (the tip keeps its line, the hint takes the other free one), at full strength; gone at the snap; never online */
 try{if(typeof dbxZone==='function')dbxZone()}catch(e){quiet('p4-play:drawOverlay',e)}   /* v4.91 (#206 A): RED ZONE end-zone pulse (CASUAL) */
 hsStrip();   /* v4.40 (bulletin #97): THEY'RE EXPECTING and THEIR LAST CALL are DOM lines in their own strip under the scoreboard (hsStrip), no longer drawn on the field */
 try{MQ.bnY=-1}catch(e){quiet('p4-play:drawOverlay',e)}   /* v4.45: where a banner ends (mq.js mqCovered); -1 = it covers the field */
 bnBox();   /* v5.70 (#413): a play's result: the one box for both engines (p4-bnr.js) */
 if(G.mode==='banner'&&G.bn&&G.bn.tc&&!(G.bn.pre>0)){const b=G.bn,z1=rsz(8,11),z0=Math.min(rsz(12,15),Math.floor((W-16)/Math.max(1,b.t.length))),bh=z0+z1+16,y0=FT+4,off=RM()?0:-Math.round((1-Math.min(1,b.a/.15))*(bh+y0)); /* v2.49: a title card is a short band in the top third of the field (never over the line of scrimmage), its second line at least 11 CSS px, and it slides in from the top in about 150 ms (none with reduced motion) */
  cx.fillStyle='rgba(6,10,20,.82)';cx.fillRect(0,y0+off,W,bh);try{MQ.bnY=y0+off+bh+10}catch(e){quiet('p4-play:drawOverlay',e)}txt(b.t,W/2,y0+off+z0+6,z0,bnInk(b.col),'center');if(b.sub)txt(String(b.sub).split('\n')[0],W/2,y0+off+z0+z1+11,z1,'#b8c4dc','center',false)}
 for(const f of fx){if(f.h){iqWord(f);continue}const fy=sy(f.y)-f.life*14+(f.dy||0)-(PXL.on.pick&&f.t==='INTERCEPTED!'?16:0);if(typeof mqCovered==='function'&&mqCovered(fy))continue;txt(f.t,sx(f.x),fy,8,f.c,'center')}   /* v4.45: CALLOUTs keep their row and are never drawn under a banner (mq.js) */
 if(G.dfo)dfoDraw()}
queueMicrotask(()=>{try{if(window.__pp)window.__pp.chooseHint=chooseHint;if(window.__pp)Object.assign(window.__pp,{showPatChoice,showKickoffChoice,setSet})}catch(e){quiet('p4-play:start',e)}});
/* v5.92 (#582): the choice's own buttons with a controller or a keyboard */
function chooseHint(a,b){try{if(gpOk()&&gpPad()&&GP.last)return'A = '+a+'      B = '+b;if(keyOn())return'1 = '+a+'      2 = '+b}catch(e){quiet('p4-play:chooseHint',e)}return'TAP TO CHOOSE'}
function pullRow(){const v=pullSens();return stRow('pulw','PULL SENSITIVITY',`<span class="spdc"><span class="spde">LESS</span><input class="spdr" type="range" min="1" max="10" step="1" value="${v}" data-pull aria-label="Pull sensitivity, 1 least to 10 most" aria-valuetext="${v} of 10"><span class="spde">MORE</span><span class="spdv" aria-hidden="true">${v}</span></span>`,'How far a pull throws the ball, in PIXEL and GRIDIRON. 5 is the usual feel; lower needs a longer pull.')}
document.addEventListener('input',e=>{try{const r=e.target&&e.target.closest&&e.target.closest('[data-pull]');if(!r)return;setSet('pullsens',+r.value);r.setAttribute('aria-valuetext',r.value+' of 10');const o=r.parentElement.querySelector('.spdv');if(o)o.textContent=r.value}catch(x){quiet('p4-play:on input',x)}});
