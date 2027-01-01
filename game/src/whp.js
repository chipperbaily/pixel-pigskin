/* ---------- v6.78 (#940 part 3, the owner, Dec 31, on Main's mockup: 'why page looks good. send it') THE PICTURE ON THE WHY? PAGE ----------
   xpl.js has the facts and builds the page, whw.js (GAMEPLAY) has the words, this file has the last play itself, small and running over and over: MAP (dots from above) or REPLAY (the game's own field, from behind the ball).
   Both stop for two seconds at the moment that decided the play (WHW's stop) with one sentence on the picture. SLOW is about a third. IF YOU KEEP / IF YOU GIVE: the same READ OPTION, the same setup and seed, the other choice (map only).
   The films are the ones REPLAY LAST PLAY uses (HL.last): GRIDIRON's through PPNEW.reel, PIXEL's recorded frames. For REPLAY the field is drawn where it always is, under the page, in this picture's shape, and copied into it. One name: WHP.
     WHP.has(L)  there is a film of this play      WHP.start(box, L, w)  runs in box (a .whb element), w = WHW's words      WHP.stop()      WHP.set(k)  'map' 'rep' 'alt' 'slow' 'go'      WHP.st()  {pic, slow, go, alt: '' | 'KEEP' | 'GIVE', rep}
     WHP.seen(L)  who came open earlier in the play, for the words (WHW.openIn), or null ---------- */
const WHP=(()=>{
const HOLD=2.2,LEAD=.4,TAIL=1,SLOWK=.35,S={box:null,L:null,w:null,pic:'rep',slow:false,go:true,t:0,hold:0,held:false,last:0,raf:0,mine:null,bad:false,nf:0},FILM=new WeakMap();
const has=L=>{try{return!!(L&&L.g===G&&rplHas()&&HL.last.n===L.hn&&!G.dfo)}catch(e){return false}};
/* ----- the play as frames: {men: [{x, y, d, ol, qb, s, id}], b: {x, y, air}}, x = yards downfield, y = across, by the seconds since the snap ----- */
function ofReel(R){if(!R||!R.ok)return null;const t0=+R.snapT||0,sp=+R.speed||1,men=st=>st.players.map(p=>({x:p.x,y:p.y,d:p.side==='def',ol:p.pos==='OL',qb:p.pos==='QB',s:/^(WR[123]|TE|RB)$/.test(p.role)?p.role:p.pos==='RB'?'RB':'',id:p.id}));
 return{fw:53.3,k:sp,len:(R.whistleT||R.dur)-t0,los:R.at(t0).los,res:R.result,at(t){const st=R.at(t0+t),b=st.ball||{};return{men:men(st),b:{x:b.x,y:b.y,air:b.state==='air'},held:b.state==='held'&&st.phase==='live',live:st.phase==='live'}}}}
function ofPixel(c){const fr=c.fr;if(!fr||fr.length<2)return null;const nR=c.recs.length,nD=c.defs.length,nO=c.ol.length,SL=['WR1','WR2','WR3','RB','TE'],T0=fr[0][0];
 return{fw:40,k:1,len:fr[fr.length-1][0]-T0,los:c.los,at(t){t=Math.max(T0,T0+t);let a=fr[0],b=null;for(const x of fr){if(x[0]<=t+1e-6)a=x;else{b=x;break}}const f=hlMix(a,b,t),men=[{x:f[5],y:f[6],qb:true,s:'',id:'QB'}];let k=7;
  for(let i=0;i<nR;i++,k+=2)men.push({x:f[k],y:f[k+1],s:SL[i]||'',id:'R'+i});for(let i=0;i<nD;i++,k+=2)men.push({x:f[k],y:f[k+1],d:true,s:'',id:'D'+i});for(let i=0;i<nO;i++,k+=2)men.push({x:f[k],y:f[k+1],ol:true,s:'',id:'O'+i});
  return{men,b:{x:f[2],y:f[3],air:f[1]===1},held:f[1]===0,live:true}}}}
function film(){const c=HL.last;if(!c)return null;if(FILM.has(c))return FILM.get(c);let f=null;try{f=c.nw?ofReel(PPNEW.reel(c.film.txt)):ofPixel(c)}catch(e){quiet('whp:film',e)}FILM.set(c,f);return f}
/* the other choice on READ OPTION. His own steering after the snap goes out: the runner runs by himself, as when nobody touches the stick */
const ALT=new WeakMap();
function alt(keep){const c=HL.last;if(ALT.has(c))return ALT.get(c);let f=null;try{const F=PPNEW.filmUnpack(c.film.txt)[0],o=[];let t=0,put=false;const snapT=+PPNEW.reel(c.film.txt).snapT||0;
  for(const s of F.steps){for(let i=0;i<s[0];i++){t+=s[1];let a=t>snapT+1e-6?[]:s[2]||[];if(!put&&t>snapT+.3){put=true;a=[{t:keep?'KEEP':'GIVE'}]}o.push(a.length?[1,s[1],a]:[1,s[1]])}}o.push([900,1/60]);
  f=ofReel(PPNEW.reel(Object.assign({},F,{steps:o,end:undefined,pack:PPNEW.pack})))}catch(e){quiet('whp:alt',e)}ALT.set(c,f);return f}
const altOf=()=>{const r=S.L&&S.L.read;return r&&!r.right&&r.play==='READ OPTION'&&HL.last&&HL.last.nw?r.kept?'GIVE':'KEEP':''};
function seen(L){try{if(!has(L)||!L.F||L.F.call.run)return null;const f=film();if(!f)return null;const o=[];for(let t=.1;t<=f.len;t+=.1){const q=f.at(t);if(!q.held)break;const qb=q.men.find(m=>m.qb);o.push({t:t*f.k,men:q.men.filter(m=>m.s),defs:q.men.filter(m=>m.d),qb,los:f.los})}return o.length>4?WHW.openIn(o):null}catch(e){quiet('whp:seen',e);return null}}
/* the man the sentence is about: he gets the ring */
function markOf(f){const L=S.L,w=S.w,F=L.F,r=L.read;if(!w.stop)return null;const q=f.at(w.stop.t/f.k),near=(p,def)=>{let b=null,bd=1e9;for(const m of q.men)if(!!m.d===def&&!m.qb){const d=Math.hypot(m.x-p.x,m.y-p.y);if(d<bd){bd=d;b=m}}return b&&b.id};
 if(r)return r.id;const s=q.men.find(m=>m.s&&w.stop.say.startsWith(L.name(m.s)+' '));if(s)return s.id;if(F&&F.sack&&F.sack.by)return F.sack.by.id;if(F&&F.thr&&F.thr.to){const m=q.men.find(m=>m.s===F.thr.to);if(m)return m.id}if(F&&F.run&&F.run.first||L.Q&&L.Q.sack)return near(q.b,true);return null}
const lab=s=>{if(!s)return'';const n=S.L.name(s);return n.replace(/^WR/,'')},CL={X:'#6aa6ff',Y:'#ffe033',B:'#ff6868',A:'#46ff8c',RB:'#c6d0e4'},col=s=>{const h=S.L.nw&&CL[lab(s)];if(h)return h;const i=['WR1','WR2','WR3','RB','TE'].indexOf(s),C=FPAL.routeField||FPAL.route;return C[i]||'#fff'};
/* ----- MAP ----- */
function map(c,f,t,mark){const k=Math.min(2,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;if(!W||!H)return;if(c.width!==Math.round(W*k)||c.height!==Math.round(H*k)){c.width=Math.round(W*k);c.height=Math.round(H*k)}
 const run=S.pic==='alt'||S.L.read||S.L.F&&S.L.F.call.run||!S.L.F&&S.w.rows.some(r=>r[0]==='THE RUN');
 if(!f.view){let lo=f.los-9,hi=f.los+13;for(let q=0;q<=f.len;q+=.1){const a=f.at(q);for(const m of a.men)if(m.qb)lo=Math.min(lo,m.x-3);else if(m.id===mark)hi=Math.max(hi,m.x+5);hi=Math.max(hi,a.b.x+5)}f.view={lo,span:Math.min(48,hi-lo)}}
 const s=Math.min(W/f.fw,H/f.view.span),fr=f.at(Math.max(0,Math.min(f.len,t))),see=H/s,x0=Math.max(f.view.lo,fr.b.x+5-see),ox=(W-f.fw*s)/2,X=y=>ox+y*s,Y=x=>H-(x-x0)*s,g=c.getContext('2d'),z=Math.max(6,Math.min(13,s*.72)),off=S.L.nw?10:0;
 g.setTransform(k,0,0,k,0,0);g.fillStyle='#17351d';g.fillRect(0,0,W,H);for(let q=Math.floor(x0/5)*5;q<x0+see+5;q+=5){const n=q-off;g.fillStyle=n>=100||n<0?'#1f5a8a':(q/5&1)?'#1f6b2c':'#23742f';g.fillRect(ox,Y(q+5),f.fw*s,5*s+1)}
 g.textAlign='center';g.textBaseline='middle';g.font='700 14px Atk,system-ui,sans-serif';for(let q=Math.ceil(x0/5)*5;q<x0+see;q+=5){const n=q-off;if(n<0||n>100)continue;g.strokeStyle=n%10?'rgba(255,255,255,.25)':'rgba(255,255,255,.5)';g.lineWidth=n===0||n===100?3:1.5;g.beginPath();g.moveTo(ox,Y(q));g.lineTo(ox+f.fw*s,Y(q));g.stroke();if(n%10===0&&n>0&&n<100){g.fillStyle='rgba(255,255,255,.75)';g.fillText(String(50-Math.abs(50-n)),ox+16,Y(q)-9)}}
 g.strokeStyle='#5fe3ff';g.lineWidth=3;g.beginPath();g.moveTo(ox,Y(f.los));g.lineTo(ox+f.fw*s,Y(f.los));g.stroke();
 /* the ways they have run so far */
 if(!f.tr){f.tr=[];for(let q=0;q<=f.len+.05;q+=.1)f.tr.push([q,f.at(q)])}
 const near=(p,L)=>{let b=null,bd=1e9;for(const m of L){const d=Math.hypot(m.x-p.x,m.y-p.y);if(d<bd){bd=d;b=m}}return b},end=f.tr[f.tr.length-1][1],car=run?near(end.b,end.men.filter(m=>m.qb||m.s)):null;
 fr.men.forEach((m,j)=>{const me=run?car&&m.id===car.id:!!m.s;if(!me)return;g.strokeStyle=run?'#ffd400':col(m.s);g.globalAlpha=.8;g.lineWidth=3;g.beginPath();for(const[q,a]of f.tr){if(q>t)break;const p=a.men[j];g.lineTo(X(p.y),Y(p.x))}g.lineTo(X(m.y),Y(m.x));g.stroke();g.globalAlpha=1});
 for(const m of fr.men){const x=X(m.y),y=Y(m.x),me=car&&m.id===car.id;g.beginPath();if(m.ol)g.rect(x-z*.8,y-z*.8,z*1.6,z*1.6);else g.arc(x,y,z,0,7);g.fillStyle=m.d?'#ff5548':me?'#ffd400':m.ol?'#5aa9ff':m.qb?'#f2f5fb':run?'#f2f5fb':col(m.s);g.fill();g.lineWidth=1.5;g.strokeStyle='#060a13';g.stroke();
  const q=m.d||m.ol?'':m.qb?'Q':lab(m.s);if(q&&(m.qb||!run||me||m.id===mark)){g.fillStyle='#060a13';g.font='700 '+Math.round(z*(q.length>1?1:1.3))+'px Atk,system-ui,sans-serif';g.fillText(q,x,y+.5)}
  if(m.id===mark){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,z*1.8,0,7);g.stroke()}}
 const b=fr.b;if(isFinite(b.x)&&isFinite(b.y)){g.fillStyle='#8a4a1c';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.ellipse(X(b.y)+(b.air?0:z*.95),Y(b.x)-(b.air?0:z*.65),z*.42,z*.66,.4,0,7);g.fill();g.stroke()}}
/* ----- REPLAY ----- */
function shape(c){for(const id of['n3gl','n3ov']){const e=document.getElementById(id);if(e)Object.assign(e.style,c?{width:c.clientWidth+'px',height:c.clientHeight+'px'}:{width:'',height:''})}if(!c)try{n3Size()}catch(e){quiet('whp:shape',e)}}
function repOn(){if(S.mine||HL.rp)return;const c=HL.last;S.mine=HL.rp={mode:'last',why:1,L:[c],i:0,t:0,last:performance.now(),cam:null,nw:!!c.nw};S.nf=0;S.vw=0;S.sp=0;if(c.nw){PRMAP.draw(null);n3RplStart(c)}}
function repOff(){const m=S.mine;if(!m)return;S.mine=null;if(HL.rp!==m)return;try{if(S.sp&&N3.v&&N3.v.spot)N3.v.spot(null)}catch(e){quiet('whp:spot',e)}if(m.nw){n3RplEnd();shape(null)}HL.rp=null}
/* PIXEL: near the stop the picture goes to the man it is about, else it follows the ball */
function focus(t,mark){const p=S.w.stop,F=film(),r=S.mine;if(!mark||!p||!F||r.cam==null||t<p.t-.5||t>p.t+.6)return null;const m=F.at(t).men.find(m=>m.id===mark);if(!m)return null;const px=(m.x-r.cam)*PPY;return[(FLIP?W-px:px)/W,(sy(m.y)-(FT-HR))/H]}
/* GRIDIRON's camera: the two men it is about (view 2.40 and later), else behind the runner, else the camera behind the QB */
function whpAim(){const R=N3R.R;if(S.vw||!R)return;S.vw=1;try{const V=n3RplViews();if(R.view&&typeof R.two==='function')R.view('pair');else if(R.view&&V.some(v=>v.id==='runner'))R.view('runner');else n3RplTo('behind')}catch(e){quiet('whp:aim',e)}}
function rep(c,t,mark){const m=S.mine;if(!m||HL.rp!==m){S.bad=true;return}const k=Math.min(2,devicePixelRatio||1),cwd=c.clientWidth,chg=c.clientHeight;if(!cwd||!chg)return;
 if(m.nw){shape(c);const ok=n3RplFrame(Math.max(0,(N3R.R?(+N3R.R.snapT||0)-N3R.t0:0)+t));if(!ok){if(++S.nf>400)S.bad=true;return}whpAim();
  const h=S.hold>0&&mark&&N3.v&&N3.v.spot?1:0;if(h!==S.sp){S.sp=h;try{const qb=film(),q=qb&&qb.at(0).men.find(x=>x.qb);N3.v.spot(h?{ids:[mark],weak:q&&q.id}:null)}catch(e){quiet('whp:spot',e)}}
  const g=document.getElementById('n3gl'),o=document.getElementById('n3ov');if(c.width!==g.width||c.height!==g.height){c.width=g.width;c.height=g.height}const x=c.getContext('2d');x.drawImage(g,0,0,c.width,c.height);if(o&&o.width>1&&!o.hidden)x.drawImage(o,0,0,c.width,c.height);return}
 m.t=Math.max(0,t);if(GPZ.on)render();   /* under MENU the game draws nothing */const base=document.getElementById('c'),bw=base.offsetWidth,bh=base.offsetHeight,f=focus(t,mark)||rplBall();if(!f||!bw)return;if(c.width!==Math.round(cwd*k)||c.height!==Math.round(chg*k)){c.width=Math.round(cwd*k);c.height=Math.round(chg*k)}
 const cw=Math.min(bw,Math.max(bw*.62,bh*.72*cwd/chg)),ch=Math.min(bh,cw*chg/cwd),q=c.width/cw,wx=Math.max(0,Math.min(bw-cw,f[0]*bw-cw*.42)),wy=Math.max(0,Math.min(bh-ch*.8,f[1]*bh-ch*.45));m.x=m.x==null?wx:m.x+(wx-m.x)*.12;m.y=m.y==null?wy:m.y+(wy-m.y)*.1;
 const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.fillStyle='#2f6b2f';x.fillRect(0,0,c.width,c.height);x.setTransform(q,0,0,q,-m.x*q,-m.y*q);for(const id of['cbg','c','cfg','ctp']){const v=document.getElementById(id);if(v&&v.width>1&&v.offsetWidth)x.drawImage(v,v.offsetLeft-base.offsetLeft,v.offsetTop-base.offsetTop,v.offsetWidth,v.offsetHeight)}}
/* ----- running ----- */
function whpStep(now){if(!S.box)return;S.raf=requestAnimationFrame(whpStep);const dt=Math.min(.1,(now-S.last)/1000);S.last=now;const c=S.box.querySelector('canvas'),cap=S.box.querySelector('.whcap');if(!c||!S.w||!G)return;
 try{const f=S.pic==='alt'?alt(altOf()==='KEEP'):film();if(!f){S.box.classList.add('none');return}const p=S.w.stop,m=S.pic==='alt'?S.L.read.id:S.mk===undefined?S.mk=markOf(f):S.mk,wait=S.pic==='rep'&&HL.rp&&HL.rp.nw&&!N3R.R;
  if(S.hold>0){if(S.go)S.hold=Math.max(0,S.hold-dt)}else if(S.go&&!wait)S.t+=dt*(S.slow?SLOWK:1);
  if(!S.held&&p&&S.t>=p.t/f.k){S.held=true;S.hold=HOLD;S.t=p.t/f.k}
  const over=S.pic==='alt'&&S.t>=f.len;if(S.t>f.len+(over?2.6:TAIL)){S.t=-LEAD;S.held=false}
  const say=S.hold>0?p.say:over?altSay(f):'';if(cap.textContent!==say){cap.textContent=say;cap.hidden=!say}
  if(S.pic==='rep')rep(c,Math.min(f.len+.5,S.t),m);else map(c,f,S.t,m);
  if(S.bad&&S.pic==='rep'){repOff();S.pic='map';S.no=true;if(S.on)S.on()}}catch(e){quiet('whp:step',e);if(S.pic==='rep'){repOff();S.pic='map';S.no=true;if(S.on)S.on()}else stop()}}
function altSay(f){const r=f.res||{},k=altOf()==='KEEP'?'Kept':'Handed off',g=Math.round((r.x||0)-f.los+10)/* the result counts from their goal line, the men from behind it */,was=S.L.r.gain|0;return k+': '+(r.kind==='td'?'touchdown!':r.kind==='fumble'?'but the ball came loose.':g>0?g+(g===1?' yard':' yards')+' this time.':g<0?-g+' lost this time.':'no gain this time.')+(r.kind!=='td'&&g<=was?' Most times it is the better read.':'')}
function whpStart(box,L,w,on){stop();S.box=box;S.L=L;S.w=w;S.on=on;S.mk=undefined;S.t=-LEAD;S.hold=0;S.held=false;S.bad=false;S.go=!RM();if(S.pic==='alt'&&!altOf())S.pic='rep';if(S.no&&S.pic==='rep')S.pic='map';if(S.pic==='rep')repOn();if(!S.go&&w.stop){S.t=w.stop.t;S.held=true;S.hold=HOLD}S.last=performance.now();S.raf=requestAnimationFrame(whpStep)}
function stop(){cancelAnimationFrame(S.raf);repOff();S.box=null}
function whpSet(k){if(k==='slow'){S.slow=!S.slow;return}if(k==='go'){S.go=!S.go;return}if(k===S.pic){S.t=-LEAD;S.held=false;S.hold=0;S.go=true;return}const b=S.box;if(k!=='rep')repOff();S.pic=k;S.t=-LEAD;S.held=false;S.hold=0;S.go=true;if(k==='rep'&&b)repOn()}
const st=()=>({pic:S.pic,slow:S.slow,go:S.go,alt:altOf(),rep:!S.no});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{WHP,WHW})}catch(e){quiet('whp:start',e)}});
return{has,start:whpStart,stop,set:whpSet,st,seen,fresh(){S.pic='rep';S.slow=false;S.no=false},alt:L=>{S.L=L;return altOf()},_s:S}})();
