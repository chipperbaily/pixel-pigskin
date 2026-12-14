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
