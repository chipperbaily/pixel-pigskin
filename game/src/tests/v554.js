/* v5.54 (#378, #379) NEW ON A PHONE in CASUAL, FINGERS ONLY: a result box after every play (CASUAL's sliding results too), routes on screen while the QB holds the ball and faded in the air, and FLIP FIELD (SIDE) by a tap, then throws by PULL and BUTTONS on the flipped field. Pictures: /tmp/v554-*.png. From v551 (v5.51 #369): the SNAP button snaps, the THROWS chip under CAMERA switches the throws (BUTTONS, then PULL), and a result box shows after every play. From v549 (v5.49 #364): every action is a real touch (Chrome's touch input, CDP Input.dispatchTouchEvent); the page is only READ. Built on v545's server. Was: v5.45 NEW ON THE SCREEN ('n3.js'). Serves the page (and play3d/<pack>/) on localhost in Chrome with WebGL (SwiftShader), then:
   1 the QUICK PLAY set-up offers CLASSIC / NEW on a computer (1180x820, a mouse) and, from v5.48, on a touch phone with 3D; CLASSIC is the default;
   2 NEW: KICK OFF loads the pack (its own cache), the game is G.eng 'new', the 3D field shows in the field's place before the snap and in the play;
   3 a whole NEW game by a bot (60 s quarters) reaches the final: no page error, quarter scores add up to the score, NEW plays were played (CLASSIC fallbacks counted),
     the final screen says NEW, no highlights or replay in it;
   4 leave mid-game, a CLASSIC game (no 3D, eng null), then NEW again (a fresh view);
   5 the pack blocked: KICK OFF with NEW says so in one line and PLAY CLASSIC starts a CLASSIC game.
   usage: node v545.js [page dir]   (default: the full page in ../; N3_ROOT=../rel for the release copy) */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const FULL=process.argv.includes('--full')||!!process.env.V545_FULL,ARG=process.argv.slice(2).filter(a=>a!=='--full');   /* v5.47 (#361): short by default (8 NEW snaps, about 4 min in all); --full = the whole game (beta and full releases only) */
const ROOT=path.resolve(ARG[0]||process.env.N3_ROOT||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TY[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const URL=()=>'http://localhost:'+srv.address().port+'/';
const INIT=()=>{localStorage.setItem('pixelPigskin.style','casual');window.__gt=0;let __l=0;const __f=t=>{if(__l)window.__gt+=Math.min(.05,(t-__l)/1000);__l=t;requestAnimationFrame(__f)};requestAnimationFrame(__f);localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.qs','1');window.__INST=1};   /* a returning player: HOME's QUICK PLAY opens the set-up; the NEW controls card is shown */
/* one bot step: kicks, their drives, banners, the snap (hurry first), a throw at 1.4 s on passes */
const BOT=`window.__bot=async(stop,maxMs)=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now(),o={snaps:0,new3d:0,shown:0,thr:0};let thrown=null;
 while(performance.now()-t0<maxMs){const G=pp.G();if(!G)break;const md=G.mode;if(stop(G,o))break;
  try{if(md==='kickoff')pp.kickDeep();else if(md==='pbp'){pp.pbpSkip();pp.pbpGo()}else if(md==='patchoice')pp.startKickAim('xp');else if(md==='kickaim')pp.kickFire(0,140);else if(md==='toask')pp.toAnswer(false,0);
   else if(md==='half'){const h=document.getElementById('bHalf');if(h)h.click()}else if(md==='dcall'){try{pp.dcAutoPick()}catch(e){}}
   else if(md==='presnap'&&!G.bn&&!(pp.BEAT&&pp.BEAT.on)){const N=pp.N3;if(G.down===4){pp.INP.call&&pp.INP.call('punt')}else if(N.v&&N.ready&&N.v.walking())N.v.hurry();else if(!N.v||!N.ready||pp.PEN.p||!pp.penOnNow()){pp.snap(G.rn?'run':'pass');o.snaps++;thrown=null}}
   else if(md==='live'&&pp.PEN.p){const st=pp.PEN.p.state;if(st.phase==='live'){o.new3d++;if(st.t>1.4&&st.ball.state==='held'&&thrown!==st){pp.INP.pack({t:'THROW',target:(o.thr++)%3,kind:'bullet'});thrown=st}}}
   if(G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null}catch(e){}
  const c=document.getElementById('n3gl');if(c&&!c.hidden)o.shown++;await W(40)}return o}`;
async function setup(p,pick){await p.goto(URL());await p.waitForFunction(()=>window.__pp);await p.evaluate(BOT);
 return p.evaluate(async pick=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.HOME.tab='ex';pp.renderHome();await W(400);pp.XH.q=60;
  const o={go:!!document.querySelector('[data-xh="go"]'),choice:!!document.querySelector('[data-xh="engN"]'),def:document.querySelector('[data-xh="engC"]')&&document.querySelector('[data-xh="engC"]').getAttribute('aria-pressed')};
  if(pick){const b=document.querySelector('[data-xh="'+(pick==='new'?'engN':'engC')+'"]');if(b)b.click();await W(200)}return o},pick)}
const kick=async p=>{await p.evaluate(()=>document.querySelector('[data-xh="go"]').click());await p.waitForFunction(()=>{const G=__pp.G();return G&&(G.eng!=='new'||__pp.N3.ready)||document.querySelector('#n3ld:not([hidden]) [data-n3="classic"]')},null,{timeout:240000})};

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const GAPS={};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const errs=[];const sizes=process.env.SIZES?process.env.SIZES.split(',').map(x=>x.split('x').map(Number)):[[844,390],[667,375]];
 for(const [w,h] of sizes){const T=w+'x'+h+': ';
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});await c.addInitScript(INIT);const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));
  const cdp=await c.newCDPSession(p);
  const touch=async(pts,ms=30)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pts[0][0],y:pts[0][1]}]});for(let i=1;i<pts.length;i++){await sleep(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pts[i][0],y:pts[i][1]}]})}await sleep(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const tap=(x,y)=>touch([[x,y]],40);
  const hold=async(x,y,ms)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const line=(x0,y0,x1,y1,n=8)=>Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);
  /* the centre of the first visible element for a selector (or matching text); null if none on screen */
  const at=(sel,txt)=>p.evaluate(([sel,txt])=>{for(const e of document.querySelectorAll(sel)){if(txt&&!new RegExp(txt).test(e.textContent))continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||e.closest('[hidden],[data-ctl-off]'))continue;
    if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;const x=r.left+r.width/2,y=r.top+r.height/2,top=document.elementFromPoint(x,y);if(top&&!(e===top||e.contains(top)))continue;return{x,y,r:[r.left,r.top,r.width,r.height]}}return null},[sel,txt]);
  const tapEl=async(sel,txt)=>{const q=await at(sel,txt);if(!q)return false;await tap(q.x,q.y);return true};
  const G=()=>p.evaluate(()=>{const g=__pp.G();if(!g)return null;const st=__pp.PEN.p&&__pp.PEN.p.state;return{mode:g.mode,poss:g.poss,down:g.down,los:g.los,me:g.me,op:g.op,bn:!!g.bn,eng:g.eng,pat:!!g.pat,
    ph:st&&st.phase,ball:st&&st.ball&&st.ball.state,ready:__pp.N3.ready,card:!!document.getElementById('n3card'),ld:!!document.querySelector('#n3ld:not([hidden])'),pc:!!(__pp.PC&&__pp.PC.on),walk:(()=>{try{return __pp.N3.v.walking()}catch(e){return false}})()}});
  await p.goto(URL());await p.waitForFunction(()=>window.__pp);await sleep(800);
  await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.openHome()});await sleep(500);   /* the device's state only (a player with a league, as the owner): every action below is a touch */
  /* 1. HOME > QUICK PLAY: the set-up */
  ok(await tapEl('[data-tt="qp"]'),T+'HOME: tapped QUICK PLAY');await sleep(600);
  const ko=await at('[data-xh="go"]'),nw=await at('[data-xh="engN"]'),mo=await at('[data-xh="more"]');
  ok(ko&&nw&&mo&&Math.abs(nw.y-ko.y)<30&&Math.abs(mo.y-ko.y)<30,T+'the set-up shows CLASSIC / NEW and MORE on screen, in the bar beside KICK OFF (NEW y '+(nw&&Math.round(nw.y))+', MORE '+(mo&&Math.round(mo.y))+', KICK OFF '+(ko&&Math.round(ko.y))+')');
  const sw=await p.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('#menu,#menu *,#xex,#xex *,#mbody')){if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='hidden'&&getComputedStyle(e).overflowX!=='clip'&&e.clientWidth>0&&!/^(SELECT|OPTION|CANVAS)$/.test(e.tagName))o.push(e.id||e.className||e.tagName)}return{o:o.slice(0,4),doc:document.documentElement.scrollWidth-innerWidth}});
  ok(!sw.o.length&&sw.doc<=0,T+'nothing on the set-up scrolls sideways '+JSON.stringify(sw));
  await tapEl('[data-xh="engN"]');await sleep(300);await tapEl('[data-xh="more"]');await sleep(300);
  ok(await p.evaluate(()=>{const e=document.querySelector('[data-n3p]');if(!e)return false;e.scrollIntoView();return document.querySelectorAll('[data-n3p]').length===3}),T+'MORE has NEW: THROWS (BY CAMERA / PULL / BUTTONS)');await p.evaluate(()=>{const s=document.getElementById('mbody');if(s)s.scrollTop=0});
  await tapEl('[data-xh="go"]');
  await p.evaluate(()=>{window.__bxs=[];let last=null;const f=()=>{try{const g=__pp.G(),b=g&&g.mode==='banner'&&g.bn&&g.poss!==undefined?g.bn:null;if(b&&b!==last){last=b;window.__bxs.push({t:b.t,box:false,tdc:!!b.tdc})}if(b&&b===last){const e=document.getElementById('n3bn');if(e&&!e.hidden&&!e.closest('[data-ctl-off]')&&e.textContent.includes(b.t))window.__bxs[window.__bxs.length-1].box=true}if(!b)last=null}catch(e){}requestAnimationFrame(f)};requestAnimationFrame(f)});   /* every result banner of the game, and whether the box showed it (read only) */
  /* 2. the pack loads; the card says how to snap; GOT IT */
  for(let i=0;i<400;i++){const g=await G();if(g&&g.card)break;await sleep(250)}
  const card=await p.evaluate(()=>(document.getElementById('n3card')||{}).textContent||'');
  ok(/tap SNAP/i.test(card)&&/drag back from the QB/i.test(card)&&/under CAMERA/.test(card),T+'the card names the SNAP button, the drag back and THROWS under CAMERA: '+card.slice(0,90));
  const cam0=await at('#n3cam');ok(!cam0,T+'the CAMERA button is hidden while the card is up');
  await tapEl('[data-n3c="ok"]');await sleep(300);
  /* 3. one whole drive with the fingers: snaps by the SNAP button, throws by the BUTTONS pad, then PULL (switched by the THROWS chip), a result box after each play */
  let pullAcross=[],flipped=false,rtHeld=0,rtHeldN=0,rtAir=0,rtAirN=0,rtAfter=0,shot=0,snaps=0,thrB=0,thrP=0,passB=0,passP=0,started=false,ended='',boxes=0,plays=0,chip=[],snapOver=0,t0=Date.now();const boxT=[];
  while(Date.now()-t0<420000){const g=await G();if(!g){ended='no game';break}
   if(g.ld||g.card){const k=await at('[data-n3c="ok"]');if(k)await tap(k.x,k.y);await sleep(300);continue}
   if(started&&(g.poss!=='me'||g.pat||g.mode==='patchoice'||g.mode==='kickaim'&&g.pat)){ended=g.pat||g.mode==='patchoice'?'touchdown':'possession over ('+g.mode+')';break}
   if(g.bn){await sleep(250);continue}
   if(g.mode==='kickoff'||g.mode==='kickaim'||(g.mode==='presnap'&&g.down===4&&g.poss==='me')){
    if(await tapEl('#bPlay')){await sleep(300)}const k=await at('[data-gp]','KICK|PUNT|FIELD');if(k){await tap(k.x,k.y);await sleep(400)}
    const g2=await G();if(g2&&g2.mode==='kickaim'){await touch(line(w*.5,h*.45,w*.5,h*.85,10),35);await sleep(1500)}if(g2&&g2.mode==='presnap'&&g2.down===4){ended='4th down kick';break}continue}
   if(g.mode==='presnap'&&g.poss==='me'&&g.ready&&!g.pc){
    if(!started){started=true}
    if(g.walk){await sleep(100);continue}
    /* the THROWS chip: on the first snap read it and tap it round to BUTTONS; from the third snap on, round to PULL */
    if(snaps===0&&!flipped){   /* FLIP FIELD: CAMERA to SIDE, then FLIP FIELD */
     const cm=await at('#n3cam');if(cm){await tap(cm.x,cm.y);await sleep(400)}
     const before=await p.evaluate(()=>{const N=__pp.N3,st=N.st,q=st&&st.players.find(x=>x.pos==='QB'&&x.side==='off');if(!q)return null;const a=N.v.project(q.x,q.y,1),b=N.v.project(q.x+10,q.y,1);return a&&b?Math.sign(b.x-a.x):null});
     const fb=await at('#n3flip');ok(!!fb,T+'SIDE camera: FLIP FIELD on screen before the snap');if(fb){await tap(fb.x,fb.y);for(let i=0;i<60;i++){const r=await p.evaluate(()=>__pp.N3.ready&&!document.querySelector('#n3ld:not([hidden])'));if(r)break;await sleep(250)}await sleep(1500)}
     const after=await p.evaluate(()=>{const N=__pp.N3,st=N.st,q=st&&st.players.find(x=>x.pos==='QB'&&x.side==='off');if(!q)return null;const a=N.v.project(q.x,q.y,1),b=N.v.project(q.x+10,q.y,1);return a&&b?Math.sign(b.x-a.x):null});
     const saved=await p.evaluate(()=>localStorage.getItem('pixelPigskin.n3Flip'));
     ok(before!==null&&after!==null&&before===-after&&saved==='1',T+'FLIP FIELD turned the field: downfield on screen went '+(before>0?'right':'left')+' -> '+(after>0?'right':'left')+', saved '+saved);flipped=true;
     await p.screenshot({path:'/tmp/v554-flipped-'+w+'.png'});continue}
    const want=snaps===0?'PULL':'BUTTONS';   /* the first snap: FLIP and PULL (a drive can end on its first play); then BUTTONS */
    for(let k=0;k<4;k++){const c=await at('#n3thr');if(!c){chip.push('none');break}const tx=await p.evaluate(()=>document.getElementById('n3thr').textContent);if(!chip.includes(tx))chip.push(tx);if(tx==='THROWS: '+want)break;await tap(c.x,c.y);await sleep(250)}
    const mode=await p.evaluate(()=>localStorage.getItem('pixelPigskin.n3Pass')||'');
    /* SNAP: one tap on the SNAP button */
    const sb=await at('#n3snap');if(!sb){ok(false,T+'no SNAP button on screen before snap '+(snaps+1));break}
    const hud=await p.evaluate(()=>['bMenu','bPlay','bRun','bChk','gh','n3cam','n3thr'].map(id=>{const e=document.getElementById(id);if(!e||e.closest('[hidden],[data-ctl-off]'))return null;const r=e.getBoundingClientRect();return r.width?[r.left,r.top,r.width,r.height]:null}));
    const sr=sb.r;if(hud.some(r=>r&&sr[0]<r[0]+r[2]&&sr[0]+sr[2]>r[0]&&sr[1]<r[1]+r[3]&&sr[1]+sr[3]>r[1]))snapOver++;
    await p.evaluate(()=>{const v=__pp.N3.v;if(v&&!v.__w){const f=v.show;v.show=function(st,ev,m){try{const b=st&&st.ball&&st.ball.state;window.__rt=window.__rt||[];if(st&&st.phase==='live')window.__rt.push([b,!!(m&&m.showRoutes!==false)])}catch(e){}return f.apply(this,arguments)};v.__w=1}window.__rt=[]});
    await tap(sb.x,sb.y);
    let live=false;for(let i=0;i<60;i++){const s=await G();if(s&&s.mode==='live'){live=true;break}await sleep(100)}
    if(!live){ok(false,T+'a tap on SNAP did not snap (mode '+(await G()).mode+')');break}
    snaps++;plays++;
    let s=await G();for(let i=0;i<9&&s&&s.mode==='live'&&s.ball==='held';i++){await sleep(100);s=await G()}   /* the drop: about 0.9 s, then throw (waiting 3 s got him sacked) */
    if(s&&s.mode==='live'&&s.ball==='held'){if(!shot){await p.screenshot({path:'/tmp/v554-dropback-'+w+'.png'});shot=1}
     if(want==='BUTTONS'){passB++;const pb=await at('#n3pad [data-n3b="0"]');if(pb){await tap(pb.x,pb.y);await sleep(300);const a=await G();if(a&&(a.mode!=='live'||a.ball!=='held'))thrB++}}
     else{passP++;const qb=await p.evaluate(()=>{const N=__pp.N3,st=N.st,q=st&&st.players.find(x=>x.pos==='QB'&&x.side==='off');if(!q)return null;const r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1),s=N.v.project(q.x,q.y,1.2),b=N.v.project(q.x-8,q.y,1.2);return s&&b?{x:r.left+s.x/k,y:r.top+s.y/k,bx:r.left+b.x/k,by:r.top+b.y/k}:null});
      if(qb){   /* #380: a full pull straight across the screen (SIDE: across the field): the aim must reach a sideline */
       /* a full pull swept round the QB (140 px, all directions): the widest landing must reach 26+ yd across (a sideline from the hash) or a sideline; let go at the widest */
       const R0=140,cl=(v,a,b2)=>Math.max(a,Math.min(b2,v));
       const diag=await p.evaluate(([x,y])=>{const N=__pp.N3,r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1);let tg=null;try{tg=N.v.tagAt?N.v.tagAt((x-r.left)*k,(y-r.top)*k,36*k):'n/a'}catch(e){tg='err'}return{tg,ball:N.st&&N.st.ball&&N.st.ball.state,mode:__pp.G().mode,pass:localStorage.getItem('pixelPigskin.n3Pass'),cam:N.cam}},[qb.x,qb.y]);
       await p.evaluate(()=>{window.__amax=null;clearInterval(window.__amT);window.__amT=setInterval(()=>{try{const a=__pp.N3.aim,q=__pp.N3.st&&__pp.N3.st.players.find(x=>x.pos==='QB'&&x.side==='off');if(a&&q){const yd=Math.abs(a.y-q.y);if(!window.__amax||yd>window.__amax.yd)window.__amax={ay:+a.y.toFixed(1),qy:+q.y.toFixed(1),yd:+yd.toFixed(1)}}}catch(e){}},5)});   /* the widest landing seen while the finger sweeps (read only) */
       await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:qb.x,y:qb.y}]});await sleep(30);
       for(let i=1;i<=4;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:qb.x,y:qb.y+R0*i/4}]});await sleep(15)}
       for(let a=0;a<=360;a+=5){const rad=(90+a)*Math.PI/180;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cl(qb.x+R0*Math.cos(rad),3,w-3),y:cl(qb.y+R0*Math.sin(rad),3,h-3)}]});await sleep(12)}
       await sleep(40);const best0=await p.evaluate(()=>{clearInterval(window.__amT);return window.__amax});const best=best0||{diag};
       const aim=best;if(aim){aim.pulled=R0;aim.qs=[Math.round(qb.x),Math.round(qb.y)];aim.wh=[w,h]}
       await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});pullAcross.push(aim);
       await sleep(300);const a=await G();if(a&&(a.mode!=='live'||a.ball!=='held'))thrP++}}}
    for(let i=0;i<200;i++){s=await G();if(!s||s.mode!=='live')break;if(shot<2&&s.ball==='air'){await p.screenshot({path:'/tmp/v554-air-'+w+'.png'});shot=2}await sleep(50)}
    {const rt=await p.evaluate(()=>window.__rt||[]);for(const [b,on] of rt){if(b==='held'){rtHeldN++;if(on)rtHeld++}else if(b==='air'){rtAirN++;if(on)rtAir++}else if(on)rtAfter++}}
    /* the result box: shown over the 3D field while the result banner is up */
    let seen=null;for(let i=0;i<70;i++){const b2=await p.evaluate(()=>{const g=__pp.G(),e=document.getElementById('n3bn');if(!g||!e)return null;const r=e.getBoundingClientRect(),vis=!e.hidden&&!e.closest('[data-ctl-off]')&&r.width>40;return{bn:!!(g.mode==='banner'&&g.bn),t:g.bn&&g.bn.t,vis,tx:e.textContent}});
     if(b2&&b2.vis&&b2.bn&&b2.tx.includes(b2.t)){seen=b2.tx;break}if(b2&&!b2.bn&&i>20)break;await sleep(100)}
    if(seen){boxes++;boxT.push(seen.slice(0,40))}else{const why=await p.evaluate(()=>{const g=__pp.G();return g.mode+' bn:'+(g.bn?JSON.stringify({t:g.bn.t,pre:g.bn.pre,tdc:!!g.bn.tdc,slide:!!g.bn.slide}):'none')});boxT.push('MISSED '+why)}
    continue}
   await sleep(250)}
  ok(started&&(snaps>=2||/touchdown/.test(ended))&&ended,T+'one whole drive with fingers only: '+snaps+' snaps, each by one tap on SNAP; ended: '+(ended||'time ran out'));
  ok(snapOver===0,T+'the SNAP button never sat over MENU, PLAY CALL, RUN, CHECK, the scoreboard, CAMERA or THROWS');
  ok(chip.length>=2&&chip.every(x=>/^THROWS: (PULL|BUTTONS)( \(BY CAMERA\))?$/.test(x)),T+'the THROWS chip under CAMERA shows and switches by a tap: '+chip.join(' > '));
  ok(passB===0||thrB>=1,T+(passB?'BUTTONS: the pad threw ('+thrB+' of '+passB+' pass snaps)':'(no BUTTONS pass snap in this drive)'));
  ok(passP===0||thrP>=1,T+(passP?'PULL: the drag from the QB threw ('+thrP+' of '+passP+' pass snaps)':'(no PULL pass snap in this drive)'));
  ok(rtHeldN>0&&rtHeld===rtHeldN,T+'routes stay on while the QB holds the ball after the snap ('+rtHeld+' of '+rtHeldN+' frames)');
  ok(rtAirN===0||rtAir===rtAirN,T+'routes still drawn (faded by the view) with the ball in the air ('+rtAir+' of '+rtAirN+' frames)');
  ok(rtAfter===0,T+'no routes once the ball is caught or the play is a run ('+rtAfter+' frames with routes)');
  ok(flipped,T+'the drive used FLIP FIELD');
  {const tt=await p.evaluate(()=>{try{return window.PPNEW.touchTune||null}catch(e){return null}});   /* v5.56 (#384): PULL's reach is the pack's (PPNEW.touchTune; its own test\touch.js checks the math); the game only hands the touches on */
   ok(tt&&tt.across===30&&tt.down===40,T+'#380 in the pack: a full pull = '+(tt&&tt.down)+' yd down / '+(tt&&tt.across)+' yd across (PPNEW.touchTune)');
   console.log('     a full pull swept round the QB, widest landing (info): '+JSON.stringify(pullAcross))}
  {const bx=await p.evaluate(()=>window.__bxs||[]);const mine=bx.filter(x=>!x.tdc&&!/KICKOFF|TOUCHBACK|PUNT|FIELD GOAL|EXTRA POINT|SAFETY|QUICK PLAY|COIN TOSS|YOUR BALL|THEIR BALL/.test(x.t)),miss=mine.filter(x=>!x.box);
   ok(mine.length>0&&!miss.length,T+'a result box for every result banner of the drive: '+(mine.length-miss.length)+' of '+mine.length+(miss.length?' (missed: '+miss.map(x=>x.t).join(' / ')+')':''))}
  /* 4. MENU hides SNAP, THROWS and the CAMERA button */
  for(let i=0;i<60;i++){const g=await G();if(g&&g.mode==='presnap')break;await sleep(250)}
  const mn=await at('#bMenu');if(mn){await tap(mn.x,mn.y);await sleep(400);ok(!(await at('#n3cam'))&&!(await at('#n3snap'))&&!(await at('#n3thr')),T+'MENU open: no CAMERA, SNAP or THROWS');const rs=await at('[data-pz="resume"]');if(rs)await tap(rs.x,rs.y)}
  await p.screenshot({path:'/tmp/v554-end-'+w+'.png'});await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
