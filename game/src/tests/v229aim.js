/* v5.11 (#229, owner: 'at the sidelines, somehow the throw isn't matching with where the circle is showing ... maybe need to let the circle go out of bounds some, like throwing it away').
   Side view, a real drag on the QB (the aim finger), FLIP off and on, toward each sideline: the ring's spot (aimLanding at the moment of release) and the landing spot (G.play.land)
   must be the same with the scatter taken out (the test hook aimScat(0) = no scatter), near the sideline and past it.
   An aim past the sideline (after the arm's reach) is a THROW-AWAY: the ring says .away, the ball lands out of bounds, the play is incomplete ('THROWN AWAY'), no catch, no pick.
   With the scatter on, an in-bounds aim still lands in bounds, an out-of-bounds aim still lands out. usage: node v229aim.js */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const toPresnap=p=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}return false});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true});
 await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1;window.__TAPHOLDOFF=1});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});
 const ev=(type,id,x,y)=>p.evaluate(([type,id,x,y])=>{const e=new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,clientX:x,clientY:y,pointerType:'touch',isPrimary:true});(type==='pointerup'?window:document.getElementById('c')).dispatchEvent(e)},[type,id,x,y]);
 /* one throw: target field spot (tx yards downfield of the QB, ty across), FLIP, scatter on/off. Returns ring, landing, result. */
 const one=async(flip,tdx,ty,scatter)=>{if(!await toPresnap(p))return{err:'no presnap'};
  const g=await p.evaluate(([flip,scatter])=>{const pp=window.__pp,S=pp.S(),G=pp.G();pp.FLIPset(flip);pp.aimScat(scatter?1:0);
   G.down=1;G.fd=G.los+10;const i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0)pp.callPlay(i);pp.INP.snap('pass');for(const d of G.defs)d.x+=30;
   const cv=document.getElementById('c'),r=cv.getBoundingClientRect(),k=r.width/cv.width,q=G.qb;
   return{qx:r.left+pp.sx(q.x)*k,qy:r.top+(pp.sy(q.y)-6-(typeof FT!=='undefined'?0:0))*k,k,q:{x:q.x,y:q.y},st:{comp:G.st.comp,ints:G.st.ints}}},[flip,scatter]);
  await p.waitForTimeout(120);
  /* client point of the QB (pt adds FT-HR: find the QB by trial: the press must land within 70 of him) */
  const Q=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),r=cv.getBoundingClientRect(),k=r.width/cv.width;return{x:r.left+pp.sx(G.qb.x)*k,y:r.top+(pp.sy(G.qb.y)-6-(window.FT-window.HR||0))*k,k,qx:G.qb.x,qy:G.qb.y,
   ddx:(pp.sx(G.qb.x)-pp.sx(G.qb.x+1))/3.4,ddy:(pp.sy(G.qb.y)-pp.sy(G.qb.y+1))/1.5}});
  const dxc=Q.ddx*tdx*Q.k,dyc=Q.ddy*(ty-Q.qy)*Q.k;   /* slingshot: canvas drag per yard, in client px */
  await ev('pointerdown',31,Q.x,Q.y);await p.waitForTimeout(30);
  const aim=await p.evaluate(()=>!!window.__pp.ctrl().aim);if(!aim)return{err:'no aim finger'};
  for(let s=1;s<=5;s++){await ev('pointermove',31,Q.x+dxc*s/5,Q.y+dyc*s/5);await p.waitForTimeout(16)}
  const ring=await p.evaluate(()=>{const a=window.__pp.ctrl().aim,L=window.__pp.aimRing(a.cx-a.px,a.cy-a.py);return{x:L.x,y:L.y,away:!!L.away}});
  await ev('pointerup',31,Q.x+dxc,Q.y+dyc);
  const land=await p.evaluate(()=>{const pl=window.__pp.G().play;return pl&&pl.land?{x:pl.land.x,y:pl.land.y,away:!!pl.away}:null});
  const res=await p.evaluate(async st=>{const pp=window.__pp;for(let i=0;i<80;i++){const G=pp.G(),pl=G.play;if(!pl||pl.phase!=='air')break;await new Promise(r=>setTimeout(r,40))}const G=pp.G(),pl=G.play;return{why:pl&&pl.why,phase:pl&&pl.phase,mode:G.mode,comp:G.st.comp-st.comp,ints:G.st.ints-st.ints}},g.st);
  return{ring,land,res}};
 const near=(a,b)=>a&&b&&Math.abs(a.x-b.x)<.05&&Math.abs(a.y-b.y)<.05;
 for(const flip of [false,true]){const F='FLIP '+(flip?'on ':'off');
  for(const ty of [37.5,39.5,-0.5+1,1.2]){const r=await one(flip,12,ty,false);if(r.err){ok(false,F+' '+r.err);continue}
   ok(near(r.ring,r.land)&&!r.ring.away,F+': aim toward y '+ty+': ring '+r.ring.x.toFixed(2)+','+r.ring.y.toFixed(2)+' = landing '+(r.land?r.land.x.toFixed(2)+','+r.land.y.toFixed(2):'none')+' (no scatter)')}
  for(const ty of [41.5,-1.5]){const r=await one(flip,12,ty,false);if(r.err){ok(false,F+' '+r.err);continue}
   ok(r.ring.away&&(r.ring.y>40||r.ring.y<0),F+': aim past the sideline (y '+ty+'): the ring goes out of bounds ('+r.ring.y.toFixed(2)+', away '+r.ring.away+')');
   ok(near(r.ring,r.land)&&r.land.away,F+':   and the ball lands on the ring ('+(r.land?r.land.y.toFixed(2):'none')+')');
   ok(r.res.why==='THROWN AWAY'&&r.res.comp===0&&r.res.ints===0,F+':   THROWN AWAY: incomplete, no catch, no pick ('+JSON.stringify(r.res)+')')}}
 /* with the scatter on: in stays in, out stays out */
 {let inOk=0,outOk=0,n=0;for(let i=0;i<4;i++){const a=await one(false,14,39.4,true),o=await one(false,14,41.8,true);if(a.err||o.err)continue;n++;if(a.land&&a.land.y>=.3&&a.land.y<=39.7&&!a.land.away)inOk++;if(o.land&&o.land.y>40&&o.land.away&&o.res.why==='THROWN AWAY')outOk++}
  ok(n>=3&&inOk===n,'scatter on: an aim just inside the sideline still lands in bounds ('+inOk+'/'+n+')');ok(n>=3&&outOk===n,'scatter on: a throw-away never comes back in bounds ('+outOk+'/'+n+')')}
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
