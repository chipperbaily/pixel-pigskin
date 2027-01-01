/* ---------- v4.24 BEHIND-THE-QB CAMERA in EXHIBITION (bulletin #53, prompt claude/pixel-pigskin-prompt-behind-qb.md). src/bq.js. Drawing and touch only: the sim, the
   catch rules, the defense, bots and saves are unchanged (bq.js is not in engine.js and draws no random numbers).
   THE SWITCH: CAMERA SIDE | BEHIND QB (pixelPigskin.bqcam, default SIDE) on EXHIBITION setup and, during an exhibition, in MENU > SETTINGS (next snap).
   WHEN (bqOn): my own offensive snaps of an exhibition (pre-snap, the live play, the result banner). Kicks, the kick screen, their drives, DEFENSE ONLY, online, the Training
   Room, leagues, replays and the PARK shot keep the side view. FLIP does not apply: the offense always goes UP the screen.
   THE CAMERA (one projection, bqP / bqInv): a pinhole BQ_BACK yd behind the line of scrimmage, BQ_HGT yd high, pitched BQ_PITCH degrees down. The focal length and centre
   are set so the line of scrimmage sits at BQ_LOSY of the canvas height and BQ_FAR yd past it at BQ_FARY. It eases forward with the ball in the air and follows the
   carrier (smoothed, never turning, never backing up past the snap camera by more than the play goes back).
   DRAWING: projected turf bands, yard lines (at least 1 px), hashes, sidelines, end zones, the line of scrimmage and the line to gain, a stand at the far end under a sky;
   front / back figures (pre-drawn bitmaps from the uniform palette, 4-frame run, crouch for the linemen) sorted far to near on the figure layer; the ball at its height with a
   ground shadow; routes, receiver markers, the aim arc and ring, all projected. The banner, HUD and MENU are the normal ones.
   TOUCH (bqMap, through p4.js ptc): a press on a projected player (QB, RB, receivers) lands on that player; anything else lands on the ground under the finger.
   Pass aim is a slingshot: drag DOWN to throw UP the field, right to throw left (the same yards of reach as aimLanding). Run steering is left / right. ---------- */
const BQ_QBK=7,BQ_BACK=11.5,BQ_HGT=9,BQ_PITCH=22,BQ_WIDE=15,BQ_LOSY=.60,BQ_FARY=.12,BQ_FAR=33,BQ_FLOOR=.6,BQ_SZ=4,BQ_K='pixelPigskin.bqcam',BQ_FH=2.05,BQ_HIT=40;
const BQ={x:0,lat:0,F:1,cy0:0,cw:0,ch:0,c:1,s:0,t:0,init:false,a0:null,r0:null,fig:{},nfig:0,draws:0,g:null};
const rkInGame=()=>{try{return!!(rkOf()&&GMD&&G.mode&&G.mode!=='over')}catch(e){return false}};   /* v5.17 (#255): a ranked game is running */
const bqPref=()=>sgv('bqcam','side')==='behind';   /* v6.26 (#660): one camera, RANKED too */
function bqSet(v){ssv('bqcam',v?'behind':'side');bqSync()}
const bqLat=y=>(y-20)*FLFW/40,bqY=l=>l*40/FLFW+20;
/* v4.28: also in the TRAINING ROOM (owner: the BEHIND QB button did nothing there); FLIP SIDES is DEFENSE ONLY, still side view */
function bqOn(){try{if(!G)return false;if(typeof rplBqWant==='function'&&rplBqWant())return true;   /* v4.99 (#206 F): REPLAY's BEHIND QB switch draws the saved play with this camera */
 const on=G.mode==='presnap'?(BQ.lon=bqPref()):(BQ.lon==null?bqPref():BQ.lon);   /* a change takes effect at the next snap */
 if(!on||!G||!GMD||!G.exh||G.online||OL.on||G.dfo||LV.on||DS.on||PS.on||(HL&&HL.rp)||(typeof RPL!=='undefined'&&RPL.el&&RPL.el.classList.contains('on'))   /* v4.37 fix: RPL.el stays set after the replay closes, so BEHIND QB went off for good after the first REPLAY (owner: "only showed for one play") */)return false;
 if(G.mode==='kickaim'||G.mode==='kick'||G.mode==='kickoff'||G.mode==='park'||G.mode==='half'||G.mode==='over'||G.mode==='pbp')return false;
 if(G.poss==='opp'||G.kick)return false;const p=G.play;if(p&&p.ret)return false;
 return G.mode==='presnap'||G.mode==='live'||G.mode==='banner'||G.mode==='patchoice'}catch(e){return false}}
/* v5.00 (#207): the camera is higher (9 yd) and closer (11.5 yd), shows about 15 yd each side of the ball (was 21) with the line of scrimmage 60% down and
   about 33 yd past it; far figures are never under BQ_FLOOR (60%) of one on the line; figures are drawn crisp (smoothing off, cached at their drawn size in
   BQ_SZ-px steps, 1:1); a player moving mostly across the field uses the side figure; a receiver off the screen's edge gets an edge arrow. */
/* the projection: world x (yards along the field), l (yards across, 0 = the middle), h (yards up) -> canvas units */
function bqSetup(){const W0=W,H0=cv.height;BQ.cw=W0;BQ.ch=H0;
 const tt=(p,dz)=>{const c=Math.cos(p),s=Math.sin(p),zc=dz*c+BQ_HGT*s,up=dz*s-BQ_HGT*c;return up/zc};
 let p=BQ_PITCH*Math.PI/180,tL=tt(p,BQ_BACK),tF=tt(p,BQ_BACK+BQ_FAR);BQ.F=(BQ_LOSY-BQ_FARY)*H0/(tF-tL);
 const zL=BQ_BACK*Math.cos(p)+BQ_HGT*Math.sin(p),Fw=W0*.47*zL/BQ_WIDE;
 if(BQ.F>Fw){   /* too narrow for the receivers: keep that zoom and tilt the camera down until the field fills the height again (LOS at BQ_LOSY, 38 yd past it at BQ_FARY) */
  let best=p,bd=1e9;for(let d=BQ_PITCH;d<=55;d+=.25){const q=d*Math.PI/180,z=BQ_BACK*Math.cos(q)+BQ_HGT*Math.sin(q),F=W0*.47*z/BQ_WIDE,err=Math.abs(F*(tt(q,BQ_BACK+BQ_FAR)-tt(q,BQ_BACK))-(BQ_LOSY-BQ_FARY)*H0);if(err<bd){bd=err;best=q}}
  p=best;tL=tt(p,BQ_BACK);BQ.F=W0*.47*(BQ_BACK*Math.cos(p)+BQ_HGT*Math.sin(p))/BQ_WIDE}
 BQ.c=Math.cos(p);BQ.s=Math.sin(p);BQ.pitch=p*180/Math.PI;BQ.cy0=BQ_LOSY*H0+BQ.F*tL}
function bqP(x,l,h){const dz=x-BQ.x,dy=(h||0)-BQ_HGT,dx=l-BQ.lat,zc=dz*BQ.c-dy*BQ.s,up=dz*BQ.s+dy*BQ.c;if(zc<.3)return null;const k=BQ.F/zc;return{x:BQ.cw/2+dx*k,y:BQ.cy0-up*k,k,z:zc}}
/* canvas point -> the ground under it (or null above the horizon) */
function bqInv(u,v){const X=(u-BQ.cw/2)/BQ.F,Y=(BQ.cy0-v)/BQ.F,df=BQ.c+Y*BQ.s,du=-BQ.s+Y*BQ.c;if(du>=-1e-4)return null;const t=-BQ_HGT/du;return{x:BQ.x+t*df,l:BQ.lat+t*X}}
/* v5.08 (#227): how far the camera stays behind the dropping QB: enough that he stands no lower than about 62% of the screen, so there is room under him to pull a long throw */
function bqDropK(){try{const a=BQ.cw/Math.max(1,BQ.ch);return a>2.1?10:a>1.6?8.5:BQ_QBK}catch(e){return BQ_QBK}}
/* the camera's aim this frame */
function bqTarget(){const p=G.play;let x=G.los-BQ_BACK,l=bqLat(20+(typeof BD==='function'?BD():0));
 if(G.mode==='presnap'||!p)return{x,l};
 if(p.phase==='air'&&p.ball&&p.land){x=Math.max(G.los-BQ_BACK,Math.min(p.ball.x,p.land.x)-BQ_BACK*.85);l=(bqLat(p.ball.y)+bqLat(p.land.y))/2;return{x,l}}
 const c=(p.phase!=='back'&&p.phase!=='air'&&p.runner)||null;if(c){x=c.x-BQ_BACK;l=bqLat(c.y);return{x,l}}
 if(p.phase==='back'&&G.qb){l=bqLat(G.qb.y);x=Math.min(x,G.qb.x-(p.qp||p.sc?BQ_QBK:bqDropK()))}return{x,l}}   /* v5.08 (#227): a drop-back backs up too, by bqDropK, so on a short screen the QB stands high enough to pull down from */   /* v5.02 (#215 2): on a rollout or a scramble the camera backs up with the QB, so he stays BQ_QBK yd in front of it (a drop-back keeps the snap camera) */
function bqCam(){const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-(BQ.t||now))/1000));BQ.t=now;const T=bqTarget();
 if(!BQ.init||BQ.g!==G||(G.mode==='presnap'&&Math.abs(BQ.x-T.x)>30)){BQ.x=T.x;BQ.lat=T.l;BQ.init=true;BQ.g=G;return}
 const k1=1-Math.exp(-dt*3),k2=1-Math.exp(-dt*2.5);BQ.x+=(T.x-BQ.x)*k1;BQ.lat+=(T.l-BQ.lat)*k2}
/* ---- the field ---- */
const BQ_HW=53.3/2;   /* half the field width in yards (FLFW) */
function bqQuad(c,a,b,cc,d,col){if(!a||!b||!cc||!d)return;c.fillStyle=col;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(cc.x,cc.y);c.lineTo(d.x,d.y);c.closePath();c.fill()}
function bqField(c){const H0=BQ.ch,W0=BQ.cw,x0=BQ.x+.6;
 const sk=c.createLinearGradient(0,0,0,H0*.5);sk.addColorStop(0,'#5d8fd0');sk.addColorStop(1,'#b9d4ef');c.fillStyle=sk;c.fillRect(0,0,W0,H0);
 /* the far stand: a wall behind the far end zone */
 {const xs=124,a=bqP(xs,-60,0),b=bqP(xs,60,0),t1=bqP(xs,60,11),t0=bqP(xs,-60,11);if(a&&b&&t1&&t0){bqQuad(c,a,b,t1,t0,'#59606e');c.fillStyle='rgba(255,255,255,.25)';const rows=6;for(let r=1;r<rows;r++){const p0=bqP(xs,-60,r*11/rows),p1=bqP(xs,60,r*11/rows);c.fillRect(p0.x,Math.round(p0.y),p1.x-p0.x,1)}
  const cols=['#e8505b','#ffd400','#4ea3ff','#f4f4f8','#4ee08a'];for(let i=0;i<160;i++){const L=-58+(i*7.3)%116,h=1+((i*37)%90)/10,q=bqP(xs,L,h);if(q){c.fillStyle=cols[i%5];c.fillRect(Math.round(q.x),Math.round(q.y),Math.max(1,q.k*.5),Math.max(1,q.k*.5))}}}}
 /* the apron, then the turf bands near to far are drawn far to near so the near ones win */
 const ap=[bqP(Math.max(x0,-16),-34,0),bqP(Math.max(x0,-16),34,0),bqP(124,34,0),bqP(124,-34,0)];if(ap.every(Boolean))bqQuad(c,ap[0],ap[1],ap[2],ap[3],'#3d6b3a');
 const mine=myC(),theirs=G.oc,none=flEzGet()===6;
 for(let k=25;k>=-2;k--){let xa=k*5,xb=xa+5;if(xb<=x0)continue;xa=Math.max(xa,x0);const ez=xa<0||xa>=100,col=(xa<0||(xa>=100&&xa<110))&&!none?ezC().d:xa>=110?'#3d6b3a':(k&1?FPAL.turf:FPAL.turf2);
  bqQuad(c,bqP(xa,-BQ_HW,0),bqP(xa,BQ_HW,0),bqP(xb,BQ_HW,0),bqP(xb,-BQ_HW,0),col)}
 if(none){c.strokeStyle='rgba(255,255,255,.42)';for(const z of[-10,100])for(let q=-BQ_HW-10;q<BQ_HW;q+=2.5){const u=Math.max(0,-BQ_HW-q,x0-z),v=Math.min(10,BQ_HW-q);if(v<=u)continue;const a=bqP(z+u,q+u,0),b=bqP(z+v,q+v,0);if(!a||!b)continue;c.lineWidth=Math.max(1,b.k*.3);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}   /* v6.25 (#661) */
 BGF.bq(c,bqP);   /* v6.51 (#778) */
 /* lines: yard lines every 5 (goal lines brighter), the sidelines, hashes every yard */
 c.fillStyle='rgba(255,255,255,.85)';
 for(let yd=0;yd<=100;yd+=5){if(yd<x0)continue;const a=bqP(yd,-BQ_HW,0),b=bqP(yd,BQ_HW,0);if(!a||!b)continue;const w=Math.max(1,Math.round(a.k*(yd%50===0?.22:.13)));c.fillRect(Math.round(a.x),Math.round(a.y-w/2),Math.round(b.x-a.x),w)}
 for(const L of[-BQ_HW,BQ_HW]){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1;c.beginPath();let st=false;for(let x=Math.max(x0,-10);x<=110;x+=2){const q=bqP(x,L,0);if(!q)continue;st?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);st=true}c.stroke()}
 for(let yd=Math.max(1,Math.ceil(x0));yd<100;yd++){if(yd%5===0)continue;for(const L of[-6.2,6.2]){const q=bqP(yd,L,0);if(!q)continue;const w=Math.max(1,q.k*.6),hh=Math.max(1,Math.round(q.k*.1));c.fillRect(Math.round(q.x-w/2),Math.round(q.y),Math.round(w),hh)}}
 /* the line of scrimmage (blue) and the line to gain (yellow), in the side view's colors */
 const ln=(x,col,wd)=>{if(x<x0)return;const a=bqP(x,-BQ_HW,0),b=bqP(x,BQ_HW,0);if(!a||!b)return;c.fillStyle=col;const w=Math.max(1,Math.round(a.k*wd));c.fillRect(Math.round(a.x),Math.round(a.y-w/2),Math.round(b.x-a.x),w)};
 if(G.fd<100&&!G.pat)ln(G.fd,FPAL.fd,.2);ln(G.los,FPAL.los,.2)}
/* routes and run arrows, projected on the ground */
function bqRoutes(c,alpha,live){G.recs.forEach((r,i)=>{const pts=[{x:r.x,y:r.y}];for(let k=live?r.pi:0;k<r.path.length;k++)pts.push(r.path[k]);if(pts.length<2)return;
 const col=r.route==='run'?FPAL.run:r.hot?FPAL.hot:RCG[i];c.save();c.globalAlpha=alpha;c.strokeStyle=col;c.lineWidth=2;c.setLineDash([5,3]);c.beginPath();let st=false,last=null,prev=null;
 for(const q of pts){const s=bqP(q.x,bqLat(q.y),0);if(!s)continue;st?c.lineTo(s.x,s.y):c.moveTo(s.x,s.y);st=true;prev=last;last=s}c.stroke();c.setLineDash([]);
 if(last&&prev){const a=Math.atan2(last.y-prev.y,last.x-prev.x);c.fillStyle=col;c.translate(last.x,last.y);c.rotate(a);c.beginPath();c.moveTo(2,0);c.lineTo(-6,-4);c.lineTo(-6,4);c.closePath();c.fill()}c.restore()})}
/* ---- the figures: front / back bitmaps from the uniform palette (32 x 56 units, built at the size they are drawn) ---- */
function bqFig(side,face,num,tone,fr,crouch,hu,up){const dp=(FIG&&FIG.R)||1,hd=Math.max(BQ_SZ*4,Math.round((hu||BQ_FH*20)*dp/BQ_SZ)*BQ_SZ),R=hd/56,key=side+face+num+'|'+tone+'|'+fr+'|'+crouch+'|'+hd+(up?'|u'+up:'');let b=BQ.fig[key];if(b)return b;   /* v5.00 (#207): built at the device-pixel size it is drawn at (BQ_SZ steps), drawn 1:1 with smoothing off */
 if(BQ.nfig>=600){BQ.fig={};BQ.nfig=0}
 const u=uniOf(side),pl=fgPal(u,SK[(tone||0)%3][0]),cv0=document.createElement('canvas');cv0.width=Math.round(32*R);cv0.height=hd;const c=cv0.getContext('2d');c.scale(R,R);
 const ol='rgba(10,10,18,.55)',box=(x,y,w,h,col)=>{c.fillStyle=ol;c.fillRect(x-.6,y-.6,w+1.2,h+1.2);c.fillStyle=col;c.fillRect(x,y,w,h)};
 const lift=crouch?8:0,leg=[0,3,0,-3][fr%4],arm=[0,-2,0,2][fr%4];
 /* legs: socks, pants, shoes */
 const lx=[11,17];lx.forEach((x,i)=>{const o=i?leg:-leg,ly=crouch?40:38;box(x,ly+Math.max(0,o)*.6,4,14-Math.abs(o)*.6,pl.S);c.fillStyle=pl.c;c.fillRect(x,ly+3,4,1.2);box(x-.5,52,5,3,pl.b);box(x-.5,30+lift*.5,5,10,pl.P)});
 c.fillStyle=pl.q;c.fillRect(10.6,30+lift*.5,1,10);c.fillRect(20.4,30+lift*.5,1,10);
 /* torso and arms */
 const ty=14+lift;box(8,ty,16,17-lift*.4,pl.J);c.fillStyle=pl.jk;c.fillRect(8,ty+14-lift*.4,16,3);box(5,ty+1,5,6,pl.J);box(22,ty+1,5,6,pl.J);
 const carry=up===3,ball=(x,y,a)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=ol;c.beginPath();c.ellipse(0,0,5,3.4,0,0,7);c.fill();c.fillStyle='#8a4b1f';c.beginPath();c.ellipse(0,0,4.4,2.8,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(-1.5,-1.6,3,.8);c.restore()};
 /* up: 3 = the ball is tucked under his right arm, the forearm round it; 1 = the throwing arm is up (his right), 2 = both arms are up (PXL.pose: a throw, a catch, a touchdown) */
 const rt=face==='b';if(carry){if(rt){box(23,ty+6,4,5,pl.sl);ball(25.4,ty+12.6,-1.2);box(22.6,ty+15.4,4.6,3,pl.g);box(5.5,ty+7+arm,4,7,pl.sl);box(5.5,ty+13+arm,4,3,pl.g)}else{box(5,ty+6,4,6,pl.sl);ball(8.6,ty+11,-1.1);box(5.4,ty+13.4,5,3,pl.sl);box(9.6,ty+13,3.2,3.2,pl.g);box(22.5,ty+7-arm,4,7,pl.sl);box(22.5,ty+13-arm,4,3,pl.g)}}else{if(up===2||up===1&&!rt){box(5.5,ty-7,4,9,pl.sl);box(5.5,ty-10,4,3,pl.g)}else{box(5.5,ty+7+arm,4,7,pl.sl);box(5.5,ty+13+arm,4,3,pl.g)}
 if(up===2||up===1&&rt){box(22.5,ty-7,4,9,pl.sl);box(22.5,ty-10,4,3,pl.g)}else{box(22.5,ty+7-arm,4,7,pl.sl);box(22.5,ty+13-arm,4,3,pl.g)}}
 if(num!=null&&num!==''){c.fillStyle=pl.n;c.font='bold 9px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(String(num),16,ty+(face==='b'?8:9))}
 if(face==='f'){c.fillStyle=pl.t;c.fillRect(13,ty,6,2)}
 /* helmet: shell, stripe on the back, face and mask on the front */
 const hy=4+lift;c.fillStyle=ol;c.beginPath();c.arc(16,hy+5,6.6,0,7);c.fill();c.fillStyle=pl.H;c.beginPath();c.arc(16,hy+5,6,0,7);c.fill();c.fillStyle=pl.hl;c.fillRect(13,hy+1,3,2);
 if(face==='b'){c.fillStyle=pl.hs;c.fillRect(15,hy-1,2,11)}else{c.fillStyle=pl.skin;c.fillRect(12.5,hy+4,7,5);c.strokeStyle=pl.m;c.lineWidth=.9;c.beginPath();c.moveTo(12,hy+6);c.lineTo(20,hy+6);c.moveTo(12,hy+8.5);c.lineTo(20,hy+8.5);c.moveTo(16,hy+4);c.lineTo(16,hy+10);c.stroke()}
 BQ.fig[key]=cv0;BQ.nfig++;return cv0}
function bqFigs(){if(!FX)return;const R=FIG.R||1;FX.setTransform(R,0,0,R,0,0);const p=G.play,live=G.mode==='live'&&p&&p.phase!=='done';FX.imageSmoothingEnabled=false;const qL=bqP(G.los,BQ.lat,0),kL=qL?qL.k:1;
 PXL.start();const all=[],pw=PXL.on.legs,hb=PXL.on.hand?PXL.b():{};let held=null;hb.go=null;/* v6.97: the ball is in his hands here; kept, the way from the center to him was played after the whistle, when the side view comes back */const add=(e,side,isO)=>{const mv=pw?PXL.legs(e,live):null,q=bqP(e.x+(mv?mv.ox:0),bqLat(e.y+(mv?mv.oy:0))+(mv?(mv.ap||0)*1.5:0),0);if(q)all.push([e,side,isO,q])};
 for(const e of G.ol)add(e,'me',1);add(G.qb,'me',1);G.recs.forEach(r=>add(r,'me',1));for(const d of G.defs)add(d,'op',0);
 all.sort((a,b)=>b[3].z-a[3].z);
 const fd=PXL.on.down&&all.find(a=>a[0].fall!=null),td=fd&&all.find(a=>a[0].dive!=null);   /* who is tackled, and by whom */
 for(const[e,side,isO,q]of all){if(PXL.on.down){if(e.fall!=null)e.fall+=ANIM_DT;if(e.dive!=null)e.dive+=ANIM_DT;if(e.miss!=null){e.miss+=ANIM_DT;if(e.miss>.5)e.miss=null}}   /* the clock of a fall runs where it is drawn (drawP): with this camera it stood still and nobody ever went down */
  const sp=Math.abs(e.vx||0)+Math.abs(e.vy||0);let fr=0;const mv=pw?PXL.legs(e,live,1):null;if(pw){if(mv.run&&e.fall==null)fr=1+((Math.floor(mv.st*2)%3)+3)%3}else if(live&&sp>1&&e.fall==null){e.bqr=(e.bqr||0)+ANIM_DT*sp*1.1;fr=1+Math.floor(e.bqr*2)%3}
  let face=isO?'b':'f';if((e.vx||0)<-1)face='f';else if((e.vx||0)>1)face='b';
  const crouch=G.mode==='presnap'&&(e.k==='OL'||e.k==='DL')?1:0;
  const kk=Math.max(q.k,kL*BQ_FLOOR);let h=BQ_FH*kk,w=h*32/56;const down=e.fall!=null&&e.fall>.15;
  /* sideways: mostly across the field (with hysteresis) -> the side figure, facing the way he goes */
  const ax=Math.abs(e.vx||0),ay=Math.abs(e.vy||0);if(live&&e.fall==null){if(!e.bqS&&ay>2.2&&ay>ax*1.6)e.bqS=1;else if(e.bqS&&(ay<1.2||ax>ay*1.1))e.bqS=0}else if(live||!mv||!mv.run||e.fall!=null||!p||p.phase!=='done')e.bqS=0;
  FX.fillStyle='rgba(0,0,0,.28)';FX.beginPath();FX.ellipse(q.x,q.y,w*.38,Math.max(1,w*.12),0,0,7);FX.fill();
  if(PXL.on.ring&&e===hb.h&&p&&p.phase!=='done'&&G.mode==='live'){FX.strokeStyle='rgba(10,10,18,.6)';FX.lineWidth=Math.max(3,w*.13);for(let k=0;k<2;k++){FX.beginPath();FX.ellipse(q.x,q.y,w*.78,Math.max(2.5,w*.27),0,0,7);FX.stroke();FX.strokeStyle='#ffd400';FX.lineWidth=Math.max(1.6,w*.075)}}   /* his words, Dec 31, 2:42 PM ET: show who has the ball, a yellow circle */
  if(e.bqS&&!down){if(e===hb.h&&PXL.on.hand)held={x:q.x+((e.vy||0)>=0?1:-1)*w*.12,y:q.y-h*.45,k:kk};try{const sc=Math.max(.25,Math.round(h/21*8)/8),fb=figSide(uniOf(side),e.tone||0,'run',(fr%4)/4,(e.vy||0)>=0?1:-1,FIG.R||1,sc);FX.drawImage(fb.c,Math.round((q.x-fb.ax/(FIG.R||1))*(FIG.R||1))/(FIG.R||1),Math.round((q.y-fb.ay/(FIG.R||1))*(FIG.R||1))/(FIG.R||1),fb.c.width/(FIG.R||1),fb.c.height/(FIG.R||1));continue}catch(x){quiet('bq:bqFigs',x)}}
  const ps=PXL.on.arms&&pw&&!down?PXL.pose(e,live,fr):null,up=!ps?0:ps==='thr0'||ps==='thr1'?1:ps[0]==='c'||ps[0]==='w'?2:0,tk=PXL.on.hand&&e===hb.h&&!up,b=bqFig(side,face,face==='b'||isO===0?e.num:'',e.tone,fr,crouch,h,tk?3:up);const bw=b.width/(FIG.R||1),bh=b.height/(FIG.R||1);
  if(tk)held={x:q.x,y:q.y,hid:1};else if(e===hb.h&&!down&&e.fall==null)held={x:q.x+w*(up===2?0:up?.27:.3)*(face==='b'?1:-1),y:q.y-h*(up===2?.98:up?.95:.42),k:kk};
  const ft=PXL.on.down&&!e.bqS?e.fall!=null?e.fall:e.dive!=null&&fd?e.dive:null:null;
  if(ft!=null){const u=Math.min(1,ft/.35),k=u*u*(3-2*u),d=e.fall!=null?(td?Math.sign(q.x-td[3].x):0)||1:(Math.sign(fd[3].x-q.x)||-1);FX.save();FX.translate(q.x,q.y-h*.1*k);FX.rotate(d*k*(e.fall!=null?1.45:1.15));FX.drawImage(b,-bw/2,-bh,bw,bh);FX.restore()}else if(down){FX.save();FX.translate(q.x,q.y);FX.rotate((e.fdir||1)*1.3);FX.drawImage(b,-bw/2,-bh*.55,bw,bh*.55);FX.restore()}else FX.drawImage(b,Math.round((q.x-bw/2)*(FIG.R||1))/(FIG.R||1),Math.round((q.y-bh)*(FIG.R||1))/(FIG.R||1),bw,bh)}
 /* receiver markers: a small colored tag over each eligible receiver */
 const showN=G.mode==='presnap'||(p&&(p.phase==='back'||p.phase==='air'));
 BQ.nt=[];   /* v5.02: the number tags drawn this frame (for the checks) */
 if(showN)G.recs.forEach((r,i)=>{if(r.route==='run'&&G.mode!=='presnap')return;const q=bqP(r.x,bqLat(r.y),BQ_FH+.35);if(!q)return;const s=Math.max(6,Math.min(14,Math.max(q.k,kL*BQ_FLOOR)*.9));
  if(q.x<4||q.x>BQ.cw-4){const L=q.x<4,ex=L?4:BQ.cw-4,ey=clamp(q.y,20,BQ.ch-20),z=12;FX.fillStyle='rgba(6,10,20,.8)';FX.fillRect(L?ex:ex-z*2.4,ey-z*.8,z*2.4,z*1.6);FX.fillStyle=RCG[i];FX.beginPath();FX.moveTo(ex,ey);FX.lineTo(ex+(L?z:-z),ey-z*.7);FX.lineTo(ex+(L?z:-z),ey+z*.7);FX.closePath();FX.fill();FX.font='bold 12px monospace';FX.textAlign='center';FX.textBaseline='middle';FX.fillText(String(i+1),ex+(L?z*1.7:-z*1.7),ey);return}   /* v5.00 (#207): off the edge: an arrow at that side, at his depth */BQ.nt[i]={x:q.x,y0:q.y-s*1.5,y1:q.y-s*.35};FX.fillStyle='rgba(6,10,20,.75)';FX.fillRect(q.x-s*.7,q.y-s*1.5,s*1.4,s*1.15);
  FX.fillStyle=RCG[i];FX.beginPath();FX.moveTo(q.x-s*.45,q.y-s*.35);FX.lineTo(q.x+s*.45,q.y-s*.35);FX.lineTo(q.x,q.y+s*.1);FX.closePath();FX.fill();FX.font='bold '+Math.round(s)+'px monospace';FX.textAlign='center';FX.textBaseline='middle';FX.fillText(String(i+1),q.x,q.y-s*.95)});
 /* PASS / RUN words over the QB and the RB before the snap */
 if(G.mode==='presnap'){const tag=(e,t,col)=>{let q=bqP(e.x,bqLat(e.y),BQ_FH+.2);if(!q)return;
   /* v5.02 (#215 5): a receiver (the RB too) has his number tag there already: the word sits just above it, not on top of it */
   const ri=G.recs.indexOf(e);if(ri>=0){const qn=bqP(e.x,bqLat(e.y),BQ_FH+.35);if(qn&&qn.x>=4&&qn.x<=BQ.cw-4){const s=Math.max(6,Math.min(14,Math.max(qn.k,kL*BQ_FLOOR)*.9));q={x:qn.x,y:qn.y-s*1.5-1}}}
   BQ.tg=BQ.tg||[];BQ.tg.push({t,x:q.x,y0:q.y-16,y1:q.y-2});
   FX.font='bold 11px monospace';FX.textAlign='center';const w=FX.measureText(t).width+8;FX.fillStyle='rgba(6,10,20,.75)';FX.fillRect(q.x-w/2,q.y-16,w,14);FX.fillStyle=col;FX.fillText(t,q.x,q.y-9)};BQ.tg=[];
  if(G.rn){const c=G.rn.c<0?G.qb:G.recs[G.rn.c];tag(c,'RUN','#ffd400')}else if(styShows('oneTarget')){}   /* v4.93 (#206 C): CASUAL: no PASS / RUN words */else{tag(G.qb,'PASS','#fff');if(typeof rbBack==='function'&&rbBack())tag(G.recs[3],'RUN','#ffd400')}}
 /* the ball at its height, with its shadow */
 TRL.draw(FX,b=>{const q=bqP(b.x,bqLat(b.y),.9+b.z*1.4);return q&&{x:q.x,y:q.y,w:Math.max(1.5,Math.max(q.k,kL*BQ_FLOOR)*.22)*1.1}});   /* v6.51 (#779) */
 const bl=curBall();if(bl){const l=bqLat(bl.y),g=bqP(bl.x,l,0),zy=(p&&p.phase==='done'&&hb.k&&!hb.h?.15:.9)+(bl.z||0)*1.4,q=held||bqP(bl.x,l,zy);if(g&&q&&!q.hid){const r=Math.max(1.5,Math.max(q.k,kL*BQ_FLOOR)*.22);FX.fillStyle='rgba(0,0,0,.35)';FX.beginPath();FX.ellipse(g.x,g.y,r*1.1,r*.4,0,0,7);FX.fill();
  FX.fillStyle='#8a4b1f';FX.beginPath();FX.ellipse(q.x,q.y,r,r*.7,-.3,0,7);FX.fill();FX.strokeStyle='#fff';FX.lineWidth=Math.max(.5,r*.15);FX.beginPath();FX.moveTo(q.x-r*.35,q.y);FX.lineTo(q.x+r*.35,q.y);FX.stroke()}}
 bqAim();FX.setTransform(1,0,0,1,0,0)}
/* the aim: the dotted arc, the landing ring and the receiver it reaches; in the air, the pulsing ring */
function bqAim(){const p=G.play;if(!p)return;const ring=(L,col,pu)=>{const c0=bqP(L.x,bqLat(L.y),0);if(!c0)return;const r=catchR()*c0.k*(pu||1);FX.strokeStyle=col;FX.lineWidth=2;FX.beginPath();FX.ellipse(c0.x,c0.y,r,r*.35,0,0,7);FX.stroke()};
 if(p.phase==='air'&&p.land){ring(p.land,'rgba(255,255,255,.85)',1+Math.sin(G.t*14)*.12);return}
 const a=ctrl.aim;if(!a||p.phase!=='back')return;const dx=a.cx-a.px,dy=a.cy-a.py;if(Math.hypot(dx,dy)<cancelR()){const q=bqP(G.qb.x,bqLat(G.qb.y),1);if(q){FX.strokeStyle='#fff';FX.lineWidth=1.5;FX.beginPath();FX.arc(q.x,q.y,16,0,7);FX.stroke()}return}
 const{L,r:man}=PAM.aim(a,dx,dy),q=G.qb,d=Math.max(1,Math.hypot(L.x-q.x,L.y-q.y));FX.fillStyle='#fff';
 for(let i=1;i<=24;i++){const u=i/24,x=q.x+(L.x-q.x)*u,y=q.y+(L.y-q.y)*u,h=1.9*(1-u)+Math.sin(Math.PI*u)*(.1*d+1)*1.1,s=bqP(x,bqLat(y),h);if(s)FX.fillRect(s.x-1.2,s.y-1.2,2.4,2.4)}
 if(L.away){const c0=bqP(L.x,bqLat(L.y),0);if(c0){const r=catchR()*c0.k,cxp=Math.max(r+4,Math.min(BQ.cw-r-4,c0.x));FX.setLineDash([4,3]);FX.strokeStyle='#a8a8a8';FX.lineWidth=2;FX.beginPath();FX.ellipse(cxp,c0.y,r,r*.35,0,0,7);FX.stroke();FX.setLineDash([]);   /* pinned on screen */
   FX.font='bold 11px system-ui,sans-serif';const tw=FX.measureText('THROW AWAY').width,tx=Math.max(tw/2+4,Math.min(BQ.cw-tw/2-4,cxp)),ty=c0.y-r*.35-8;FX.textAlign='center';FX.lineWidth=3;FX.strokeStyle='#000';FX.strokeText('THROW AWAY',tx,ty);FX.fillStyle='#fff';FX.fillText('THROW AWAY',tx,ty)}return}   /* v5.11 (#229 3): past the sideline, grey dashed with THROW AWAY */
 ring(L,L.oob?'#a8a8a8':'#ffd400');{const c0=bqP(L.x,bqLat(L.y),0);if(c0)BLT.tag((t,x,y)=>{FX.font='bold 12px system-ui,sans-serif';FX.textAlign='center';FX.lineWidth=3;FX.strokeStyle='#000';FX.strokeText(t,x,y);FX.fillStyle='#fff';FX.fillText(t,x,y)},c0.x,c0.y-catchR()*c0.k*.35-6,BQ.cw)}
 if(man){const s=bqP(man.x,bqLat(man.y),1);if(s)PAM.ring(FX,s.x,s.y,Math.max(12,s.k*.95),Math.max(18,s.k*1.45));return}   /* v6.52 (#785) */
 let best=null,bd=8;G.recs.forEach((r,i)=>{const k=dst(r,L);if(k<bd){bd=k;best=i}});
 if(best!==null){const r=G.recs[best],g=predictRec(r,d/airSpd(L.x)),s=bqP(g.x,bqLat(g.y),.4);if(s){FX.strokeStyle=RCG[best];FX.lineWidth=2;FX.beginPath();FX.arc(s.x,s.y,Math.max(5,s.k*.7),0,7);FX.stroke()}}}
/* ---- one frame (p4.js render0 calls it instead of the side field when bqOn) ---- */
function bqRender(lo){bqSetup();bqCam();BQ.draws++;const c=lo;c.save();c.setTransform(1,0,0,1,0,0);
 try{bqField(c);const p=G.play;if(G.mode==='presnap'){if(typeof cdSrc!=='function'||cdSrc()!=='RND')bqRoutes(c,.55,false)}else if(p&&p.phase==='back')bqRoutes(c,.6,true);else if(p&&p.phase==='air')bqRoutes(c,.25,true)}finally{c.restore()}
 const lay=figBegin();if(lay){bqFigs();cx=TX}else cx=lo;drawOverlay()}
/* ---- touch: canvas units -> the side view's coordinates the old hit-tests use ---- */
/* v5.08 (#227): the pull down from the QB is the side view's pull, one to one near the QB, then eased up so a pull to 24 px above the bottom edge reaches the longest
   throw (maxThrow, as aimLanding turns the side pull into yards: 3.4 px per px, PPY px a yard; the side pull itself stops at 140, as in p4-loop.js). The room is measured from where the finger went down, on this screen. */
function bqPull(d){try{if(d<=0)return d;const room=Math.max(30,BQ.ch-24/cssK()-BQ.a0.y),need=Math.min(140,maxThrow()*PPY/3.4*1.03)/pullF();if(need<=room)return d;
 const t=Math.min(d/room,1);return d+(need-room)*t*t+(d>room?(d-room)*need/room:0)}catch(e){return d}}
function bqMap(x,y){try{bqSetup();
 const a=ctrl.aim,p=G.play;
 if(a&&BQ.a0){const ddx=x-BQ.a0.x,ddy=y-BQ.a0.y;return{x:a.px+(FLIP?1:-1)*bqPull(ddy),y:a.py+ddx}}   /* the slingshot: down = up the field, right = to the left */
 if(ctrl.down&&p&&p.phase==='run'&&G.mode==='live')return{x,y:x};   /* steering: left / right is across the field */
 BQ.a0={x,y};
 /* a press near a projected player (QB, RB, receivers) lands on him */
 let best=null,bd=BQ_HIT;for(const e of[G.qb,...G.recs]){if(!e)continue;const q=bqP(e.x,bqLat(e.y),BQ_FH*.5);if(!q)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;best=e}}
 if(best)return{x:sx(best.x),y:sy(best.y)-6};
 const g=bqInv(x,y);if(!g)return{x:-999,y:-999};return{x:sx(g.x),y:sy(clamp(bqY(g.l),-5,45))}}catch(e){return{x,y:y+FT-HR}}}
try{addEventListener('pointerup',()=>{BQ.a0=null});addEventListener('pointercancel',()=>{BQ.a0=null})}catch(e){quiet('bq:start',e)}
/* ---- the CAMERA row (EXHIBITION setup, and MENU > SETTINGS during an exhibition) ---- */
function bqRow(){const on=bqPref();
 return stRow('bqw','CAMERA',[[0,'SIDE'],[1,'BEHIND QB']].map(([v,t])=>`<button class="btn xs ${(v===1)===on?'sel':'alt'}" data-bq="${v}" aria-pressed="${(v===1)===on}">${t}</button>`).join(''),'Your snaps seen from the side or from behind the QB. From the next snap.')}
function bqSync(){try{document.querySelectorAll('[data-bq]').forEach(b=>{const v=(b.dataset.bq==='1')===bqPref();b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('bq:bqSync',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-bq]');if(b)bqSet(b.dataset.bq==='1')}catch(x){quiet('bq:on click',x)}});
