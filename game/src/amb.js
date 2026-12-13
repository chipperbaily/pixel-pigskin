/* ---------- v4.22 AMBIANCE PACK 2 (bulletin #71, prompt claude/pixel-pigskin-prompt-ambiance-pack2.md). src/amb.js. Drawing and sound only: no grn() / Math.random
   (choices come from ambHash of the game's stream at its first frame, like the rain roll), nothing in a save but the two device rows.
   1 NIGHT GAMES (pixelPigskin.night, default ON): playoff / title games, and about 1 game in 3 (ambHash). LIGHT, like dusk under the lights: the turf picture is multiplied
     by NIGHT_MUL in flBuild (baked, like the wet turf), the park behind gets NIGHT_FILTER (CSS on #cbg), four light towers stand at the park corners and warm light pools
     sit at the field's corners (LIGHT_A). Lines, numbers, players, ball, rings and the HUD are drawn after the tint at full strength. Banner: UNDER THE LIGHTS.
   2 SNOW (WEATHER: OFF / RAIN / SNOW / RANDOM; looks only, wxRain is false for SNOW): a light patchy dusting baked into the turf (at most SNOW_MAX over the green) and
     SNOW_N slow flakes drawn on the field canvas, so under the players. RANDOM keeps the rain roll (and its wind): in a league it shows as snow in the last third of the
     season and the playoffs, in an exhibition snow or rain by ambHash. Reduced motion: no flakes.
   3 CHAIN CREW: an orange stick at the line of scrimmage and one at the first-down line (none on goal to go) on the near sideline; they ease to the new spots between
     plays (STICK_EASE), never during one. Phone: just the stick tops at the field's bottom edge (and small marks at the top edge). Tablet (spare rows under the field):
     full sticks and the chain in the strip in front of the fence (#cbg).
   4 PREGAME SHOW and 5 HALFTIME SHOW (pixelPigskin.shows, default ON; hand-played league games and exhibitions, not online, DEFENSE ONLY or the Training Room):
     a run-out through smoke and a coin-toss scene (about PGS_RUN + PGS_TOSS s, a tap skips; the toss result is decided as before and shown by the old banner after it);
     at halftime the band spells the team's letters while a stats card shows the score and yards. Under automation both are skipped unless window.__SHOWS (like the
     title screen), and night is off unless window.__NIGHT, so the old tests keep their pictures.
   ---------- */
const NIGHT_K='pixelPigskin.night',SHOWS_K='pixelPigskin.shows',NIGHT_MUL=[.66,.70,.86],NIGHT_FILTER='brightness(.7) saturate(.85)',LIGHT_A=.07,
 SNOW_MAX=.28,SNOW_N=38,STICK_EASE=.13,PGS_RUN=3.5,PGS_TOSS=2.5,STICK_C='#ff8a1f',STICK_D='#5a2a00';
const ambAuto=()=>{try{return !!navigator.webdriver||/jsdom/i.test(navigator.userAgent)}catch(e){return false}};   /* like the title screen (hs.js ttlShow) */
const nightPref=()=>{try{if(ambAuto()&&!window.__NIGHT)return false;return localStorage.getItem(NIGHT_K)!=='0'}catch(e){return true}};
const showsPref=()=>{try{if(ambAuto()&&!window.__SHOWS)return false;return localStorage.getItem(SHOWS_K)!=='0'}catch(e){return true}};
function ambHash(seed,salt){let h=Math.imul((seed|0)^salt,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return h>>>0}
const AMB={g:null,night:false,po:false,late:false,seed:0,los:null,fd:null,t:0,sk:'',pd:-1,pg:null,hs:null};
const AMB_PO=/PLAYOFF|SEMIFINAL|CHAMPIONSHIP|FINAL|BOWL|WILD CARD|QUARTERFINAL|TITLE|ROUND/i;
function ambGame(){if(!G)return;if(AMB.g===G)return;AMB.g=G;AMB.los=null;AMB.fd=null;
 AMB.seed=typeof G.rs==='number'?G.rs:(Date.now()|0);const lb=String(G.label||'');AMB.po=!G.exh&&AMB_PO.test(lb);
 AMB.night=AMB.po||ambHash(AMB.seed,0x41c64e6d)%3===0;
 const m=/WEEK\s+(\d+)\s+OF\s+(\d+)/i.exec(lb);AMB.late=G.exh?(ambHash(AMB.seed,0x2545f491)&1)===1:(AMB.po||(m?+m[1]>(+m[2])*2/3:false))}
function nightOn(){try{if(!G||!nightPref())return false;ambGame();return AMB.night}catch(e){return false}}
/* the weather as drawn: 'rain', 'snow' or null */
function wxLook(){try{const m=flWxGet();if(!m||!G)return null;if(m===1)return'rain';if(m===3)return'snow';if(!wxRain())return null;ambGame();return AMB.late?'snow':'rain'}catch(e){return null}}
/* baked into the turf picture (p4.js flBuild): the dusting, then the night tint */
function ambBake(g,o){if(!o||(!o.night&&!o.snow))return;const im=g.getImageData(0,0,FLPW,FLPH),d=im.data;
 if(o.snow){for(let r=0;r<FLPH;r+=2)for(let cc=0;cc<FLPW;cc+=2){const X=cc/PPY,Z=r/FLPH*FLFW,v=flNoise(X*.32,Z*.45)*.62+flNoise(X*1.4+5,Z*1.8+3)*.38,t=Math.max(0,Math.min(1,(v-.5)/.3));
  const a=t*t*(3-2*t)*SNOW_MAX;if(a<=.01)continue;for(let y=r;y<r+2&&y<FLPH;y++)for(let x=cc;x<cc+2;x++){const i=(y*FLPW+x)*4;d[i]+=(236-d[i])*a;d[i+1]+=(242-d[i+1])*a;d[i+2]+=(248-d[i+2])*a}}}
 if(o.night)for(let i=0;i<d.length;i+=4){d[i]*=NIGHT_MUL[0];d[i+1]*=NIGHT_MUL[1];d[i+2]*=NIGHT_MUL[2]}
 g.putImageData(im,0,0)}
/* the park's CSS filter (rain and night together) */
function ambFilter(){const f=[];if(wxLook()==='rain')f.push('brightness(.78) saturate(.85)');if(nightOn())f.push(NIGHT_FILTER);return f.join(' ')}
/* ---- per frame on the field canvas (after drawField, before the players' layer) ---- */
function ambField(){if(!GMD||DS.on||!G||G.mode==='park'||(G.mode==='kickaim'&&G.ka))return;ambGame();const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-(AMB.t||now))/1000));AMB.t=now;
 if(nightOn()){cx.save();cx.globalCompositeOperation='lighter';const R=Math.max(W,FB-FT)*.3;
  for(const[x,y]of[[0,FT],[W,FT],[0,FB],[W,FB]]){const gr=cx.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'rgba(255,214,150,'+LIGHT_A+')');gr.addColorStop(1,'rgba(255,214,150,0)');cx.fillStyle=gr;cx.fillRect(Math.max(0,x-R),Math.max(FT,y-R),R*2,R*2)}cx.restore()}
 ambSticksStep(dt);if(!ambTab()&&AMB.los!=null)ambTops()}
/* the sticks: where they should be, eased between plays */
function ambStickT(){if(!G||G.pat||!(G.mode==='presnap'||G.mode==='live'||G.mode==='banner')||G.poss==='opp')return null;const los=G.los,fd=G.fd<100&&G.fd>los?G.fd:null;return{los,fd}}
function ambSticksStep(dt){const t=ambStickT();if(!t){AMB.los=null;return}
 if(AMB.los==null||RM()){AMB.los=t.los;AMB.fd=t.fd;return}
 if(G.mode==='live')return;const k=Math.min(1,dt/STICK_EASE);AMB.los+=(t.los-AMB.los)*k;if(t.fd==null)AMB.fd=null;else AMB.fd=AMB.fd==null?t.fd:AMB.fd+(t.fd-AMB.fd)*k}
const ambTab=()=>{try{return PK.B>=26}catch(e){return false}};
function ambTops(){const xs=[AMB.los,AMB.fd].filter(v=>v!=null).map(v=>Math.round(sx(v)));cx.save();
 for(const x of xs){if(x<-8||x>W+8)continue;cx.fillStyle=STICK_D;cx.fillRect(x-1,FB-8,3,8);cx.fillRect(x-4,FB-14,8,7);cx.fillStyle=STICK_C;cx.fillRect(x,FB-8,1,8);cx.fillRect(x-3,FB-13,6,5);
  cx.fillStyle=STICK_C;cx.fillRect(x-1,FT,3,3)}cx.restore()}
/* ---- on the park canvas (#cbg): the towers at night and the tablet sticks. Before parkDraw: force a redraw when the sticks moved; after: draw on a fresh copy ---- */
function ambParkPre(){if(!GMD||!G||!cvB)return;const k=(ambTab()&&AMB.los!=null?Math.round(sx(AMB.los))+'|'+(AMB.fd==null?'':Math.round(sx(AMB.fd))):'')+'|'+(nightOn()?1:0);if(k!==AMB.sk){AMB.sk=k;PK.key=''}}
function ambParkPost(){if(!GMD||!G||!cvB||!PK.vis||PK.draws===AMB.pd)return;AMB.pd=PK.draws;const rowTop=PK.AB+HR,yb=rowTop+258;
 if(nightOn()){for(const X of[-14,114]){const x=Math.round(sx(X));if(x<-20||x>W+20)continue;
  const tower=(y0,y1)=>{BX.fillStyle='#3a3f48';BX.fillRect(x-1,Math.min(y0,y1),2,Math.abs(y1-y0));BX.fillStyle='#22262d';BX.fillRect(x-7,y0-3,14,7);BX.fillStyle='#fff6c8';for(let i=0;i<3;i++)for(let j=0;j<2;j++)BX.fillRect(x-6+i*4,y0-2+j*3,3,2);
   const gr=BX.createRadialGradient(x,y0,0,x,y0,18);gr.addColorStop(0,'rgba(255,240,190,.55)');gr.addColorStop(1,'rgba(255,240,190,0)');BX.fillStyle=gr;BX.fillRect(x-18,y0-18,36,36)};
  if(rowTop>=14)tower(Math.max(5,rowTop-10),rowTop);if(PK.B>=20)tower(yb+Math.min(PK.B-6,30),yb+PK.B)}}
 if(ambTab()&&AMB.los!=null){const xs=[AMB.los,AMB.fd].filter(v=>v!=null).map(v=>Math.round(sx(v)));
  if(xs.length===2){BX.fillStyle='#d9d2c0';BX.fillRect(Math.min(...xs),yb+12,Math.abs(xs[1]-xs[0]),1)}
  for(const x of xs){BX.fillStyle=STICK_D;BX.fillRect(x-1,yb+2,3,22);BX.fillRect(x-4,yb+1,9,7);BX.fillStyle=STICK_C;BX.fillRect(x,yb+3,1,20);BX.fillRect(x-3,yb+2,7,5)}}}
/* ---- snow flakes (like rainDraw, a quarter of the count, slow, swaying) ---- */
const SNW={x:null,y:null,s:null,w:0,h:0,t:0,seed:91,draws:0};
const snwR=()=>((SNW.seed=Math.imul(SNW.seed,1664525)+1013904223>>>0)/4294967296);
function snowDraw(){if(!GMD||DS.on||!G||G.mode==='over'||G.mode==='park'||(G.mode==='kickaim'&&G.ka)||wxLook()!=='snow'||RM())return;
 const y0=FT-HR,h=FB-y0;if(SNW.w!==W||SNW.h!==h){SNW.x=new Float32Array(SNOW_N);SNW.y=new Float32Array(SNOW_N);SNW.s=new Float32Array(SNOW_N);for(let i=0;i<SNOW_N;i++){SNW.x[i]=snwR()*W;SNW.y[i]=snwR()*h;SNW.s[i]=28+snwR()*26}SNW.w=W;SNW.h=h}
 const now=performance.now(),dt=Math.min(.05,Math.max(0,(now-SNW.t)/1000));SNW.t=now;cx.save();cx.fillStyle='rgba(255,255,255,.85)';
 for(let i=0;i<SNOW_N;i++){let y=SNW.y[i]+SNW.s[i]*dt;if(y>h+2){y=-2;SNW.x[i]=snwR()*W}SNW.y[i]=y;const x=SNW.x[i]+Math.sin(now/900+i*1.7)*5;cx.fillRect(Math.round(x),Math.round(y0+y),i%3?2:1,i%3?2:1)}
 cx.restore();SNW.draws++}
/* ---- 4 PREGAME SHOW ---- */
function pgsWant(){try{return showsPref()&&!!G&&GMD&&!G.online&&!OL.on&&!G.dfo&&!G.trn&&!(typeof TRN!=='undefined'&&TRN.on)}catch(e){return false}}
function pgsRun(next){let done=false;const g0=G;const el=document.createElement('div');el.id='pgs';el.setAttribute('role','img');el.setAttribute('aria-label','The team runs out, then the coin toss');
 const cv=document.createElement('canvas');el.appendChild(cv);const sk=document.createElement('div');sk.className='pgsk';sk.textContent='TAP TO SKIP';el.appendChild(sk);(document.getElementById('app')||document.body).appendChild(el);
 const LW=320,LH=Math.max(120,Math.round(320*(el.clientHeight||390)/(el.clientWidth||844)));cv.width=LW;cv.height=LH;const c=cv.getContext('2d');
 const me=myC(),op=G.oc,nt=nightOn(),rm=RM(),T0=performance.now(),TT=PGS_RUN+PGS_TOSS;AMB.pg=el;
 try{MU.show=1;musTick()}catch(e){}try{sndFan(true,true)}catch(e){}
 const fin=go=>{if(done)return;done=true;try{el.remove()}catch(e){}AMB.pg=null;try{MU.show=0}catch(e){}if(go&&G===g0&&GMD)next()};
 el.addEventListener('pointerdown',e=>{e.preventDefault();fin(true)});const kd=e=>{if(done){document.removeEventListener('keydown',kd);return}if(/^(Escape|Enter| )$/.test(e.key)){fin(true);document.removeEventListener('keydown',kd)}};document.addEventListener('keydown',kd);
 const fig=(x,y,col,dk,f)=>{c.fillStyle=dk;c.fillRect(x-2,y-9,5,4);c.fillStyle=col;c.fillRect(x-2,y-5,5,5);c.fillStyle=dk;c.fillRect(x-2+(f?1:0),y,2,3);c.fillRect(x+1-(f?1:0),y,2,3)};
 const ground=()=>{const g=c.createLinearGradient(0,0,0,LH);g.addColorStop(0,nt?'#1c3f2a':'#2f7a39');g.addColorStop(1,nt?'#173523':'#286a31');c.fillStyle=g;c.fillRect(0,0,LW,LH);
  c.fillStyle=nt?'rgba(255,255,255,.55)':'rgba(255,255,255,.7)';for(let x=10;x<LW;x+=30)c.fillRect(x,0,1,LH);c.fillRect(0,LH-14,LW,1);
  if(nt){for(const x of[18,LW-18]){const gr=c.createRadialGradient(x,8,0,x,8,90);gr.addColorStop(0,'rgba(255,230,170,.35)');gr.addColorStop(1,'rgba(255,230,170,0)');c.fillStyle=gr;c.fillRect(x-90,0,180,100);c.fillStyle='#fff6c8';c.fillRect(x-6,4,12,4)}}};
 const draw=t=>{ground();
  if(t<PGS_RUN){const k=t/PGS_RUN;   /* the run-out: smoke at the tunnel (right), the team streams to midfield and forms up */
   for(let i=0;i<7;i++){const a=(t*1.3+i*.37)%1,r=6+a*22;c.fillStyle='rgba(225,225,225,'+(.45*(1-a))+')';c.beginPath();c.arc(LW-26+Math.sin(i*2.1)*10,LH-40+Math.cos(i*1.3)*8-a*18,r,0,7);c.fill()}
   for(let i=0;i<11;i++){const d=Math.max(0,Math.min(1,(k*1.6-i*.05))),tx=LW*.3+(i%4)*16,ty=LH*.4+Math.floor(i/4)*16,sx0=LW-24,sy0=LH-36,x=sx0+(tx-sx0)*d,y=sy0+(ty-sy0)*d;fig(Math.round(x),Math.round(y),me.c,me.d,(t*8+i)%2<1&&d<1)}
   c.fillStyle='#fff';c.font='10px "Press Start 2P",monospace';c.textAlign='center';c.fillText(String(S.name||'').toUpperCase().slice(0,22),LW/2,18)}
  else{const u=Math.min(1,(t-PGS_RUN)/PGS_TOSS),cxm=LW/2,gy=LH*.62;   /* the coin toss: a ref in stripes, two captains each side, the coin up and down */
   for(let i=0;i<2;i++){fig(cxm-34-i*12,gy,me.c,me.d,0);fig(cxm+34+i*12,gy,op.c,op.d,0)}
   for(let j=0;j<5;j++){c.fillStyle=j%2?'#111':'#f2f2f2';c.fillRect(cxm-2,gy-5+j,5,1)}c.fillStyle='#e8c39e';c.fillRect(cxm-2,gy-9,5,4);c.fillStyle='#111';c.fillRect(cxm-2,gy,2,3);c.fillRect(cxm+1,gy,2,3);
   const ca=Math.min(1,u/.75),cy=gy-10-Math.sin(ca*Math.PI)*LH*.42,sq=ca<1?Math.abs(Math.cos(ca*18)):1;c.fillStyle='#ffd400';c.beginPath();c.ellipse(cxm+(ca<1?0:6),ca<1?cy:gy+2,3,Math.max(.6,3*sq),0,0,7);c.fill();
   c.fillStyle='#fff';c.font='10px "Press Start 2P",monospace';c.textAlign='center';c.fillText('COIN TOSS',cxm,18)}};
 if(rm){draw(PGS_RUN*.95);setTimeout(()=>{if(!done){draw(PGS_RUN+PGS_TOSS*.99);setTimeout(()=>fin(true),1100)}},1100);return}
 const tick=()=>{if(done)return;if(G!==g0||!GMD){fin(false);return}const t=(performance.now()-T0)/1000;if(t>=TT){fin(true);return}draw(t);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
/* ---- 5 HALFTIME SHOW (scr.js showHalfShow puts it above the box score; the old text and START 2ND HALF stay) ---- */
const AMB_FONT={A:'0e11111f111111',B:'1e11111e11111e',C:'0e11101010110e',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0e1110171111 0f',H:'1111111f111111',I:'0e04040404040e',J:'07020202021 20c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e111111151 20d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1f02040201110e',4:'02060a121f0202',5:'1f101e0101110e',6:'0608101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01020c'};
function hlsDots(txt){const out=[];const L=String(txt||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'GO';[...L].forEach((ch,k)=>{const h=(AMB_FONT[ch]||AMB_FONT.O).replace(/\s/g,'');for(let r=0;r<7;r++){const v=parseInt(h.substr(r*2,2),16);for(let q=0;q<5;q++)if(v&(16>>q))out.push([k*6+q,r])}});return{d:out,n:L.length}}
function hlsWant(){return pgsWant()}
function hlsHtml(){try{if(!hlsWant())return'';const st=G.st,o=G.ost,pls=Object.entries(G.pl||{}),top=pls.map(([n,v])=>[n,(v.ruy||0)+(v.recy||0)]).sort((a,b)=>b[1]-a[1])[0];
 const tp=top&&top[1]>0?`${hmEsc(plShow(top[0]))} ${top[1]} YDS`:'-';
 return`<div class="hls" id="hls"><canvas class="hlsc" width="216" height="90" aria-label="The band spells ${hmEsc(abbr(S.name))}"></canvas><div class="hlsk"><h4>HALFTIME</h4><div class="hlss"><b>${hmEsc(abbr(S.name))} ${G.me}</b> - <b>${hmEsc(abbr(G.opp.name))} ${G.op}</b></div>
  <table><tr><td>PASSING</td><td>${st.comp}/${st.att} - ${st.pyd} YDS</td></tr><tr><td>RUSHING</td><td>${st.ryd} YDS</td></tr><tr><td>${hmEsc(abbr(G.opp.name))} OFFENSE</td><td>${o.yd||0} YDS - ${o.td||0} TD</td></tr><tr><td>YOUR TOP PLAYER</td><td>${tp}</td></tr></table></div></div>`}catch(e){return''}}
function hlsStart(){try{const cv=document.querySelector('#hls .hlsc');if(!cv)return;const c=cv.getContext('2d'),me=myC(),D=hlsDots(abbr(S.name)),sc=7,w=D.n*6*sc-sc,ox=Math.round((cv.width-w)/2),oy=14,T0=performance.now(),rm=RM();
 const tgt=D.d.map(([q,r])=>[ox+q*sc+3,oy+r*sc+3]),st=tgt.map((p,i)=>[p[0]+((i*37)%40-20),cv.height+6+(i%5)*4]);
 const draw=k=>{c.fillStyle='#2a7030';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='rgba(255,255,255,.35)';for(let x=8;x<cv.width;x+=24)c.fillRect(x,0,1,cv.height);
  tgt.forEach((p,i)=>{const d=Math.max(0,Math.min(1,k*1.4-i*.008)),e=d*d*(3-2*d),x=st[i][0]+(p[0]-st[i][0])*e,y=st[i][1]+(p[1]-st[i][1])*e+(d>=1?Math.sin(k*9+i)*.6:0);c.fillStyle=i%3?me.c:me.d;c.fillRect(Math.round(x)-2,Math.round(y)-2,4,4);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(Math.round(x)-2,Math.round(y)+2,4,1)})};
 if(rm){draw(2);return}const tick=()=>{if(!cv.isConnected)return;const k=(performance.now()-T0)/1400;draw(k);if(k<3)requestAnimationFrame(tick)};requestAnimationFrame(tick)}catch(e){}}
/* ---- SETTINGS rows (next to WEATHER, hp.js flRow) ---- */
function ambRows(){const n=(()=>{try{return localStorage.getItem(NIGHT_K)!=='0'}catch(e){return true}})(),s=(()=>{try{return localStorage.getItem(SHOWS_K)!=='0'}catch(e){return true}})();
 return stRow('ngw','NIGHT GAMES',SNB('ngw','',n,'ngt'),'PLAYOFF AND TITLE GAMES ARE PLAYED UNDER THE LIGHTS, AND ABOUT 1 GAME IN 3. IT ONLY CHANGES THE LOOK.')
  +stRow('shw','PREGAME & HALFTIME SHOW',SNB('shw','',s,'shw'),'A RUN-OUT AND A COIN TOSS BEFORE THE GAME, AND THE BAND AT HALFTIME. TAP TO SKIP.')}
function ambSync(){try{const set=(sel,att,on)=>document.querySelectorAll(sel+' [data-'+att+']').forEach(b=>{const v=(b.getAttribute('data-'+att)==='1')===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')});
 set('.ngw','ngt',localStorage.getItem(NIGHT_K)!=='0');set('.shw','shw',localStorage.getItem(SHOWS_K)!=='0')}catch(e){}}
document.addEventListener('click',e=>{try{let b=e.target.closest&&e.target.closest('[data-ngt]');if(b){localStorage.setItem(NIGHT_K,b.dataset.ngt==='1'?'1':'0');ambSync();try{FLC.ord.forEach(k=>delete FLC.m[k]);FLC.ord.length=0;PK.key=''}catch(x){}return}
 b=e.target.closest&&e.target.closest('[data-shw]');if(b){localStorage.setItem(SHOWS_K,b.dataset.shw==='1'?'1':'0');ambSync()}}catch(x){}});
