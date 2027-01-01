/* ---------- v4.14 REPLAY LAST PLAY + SAVE OR SEND (bulletin #59, prompt claude/pixel-pigskin-prompt-replay-last-play.md). src/rpl.js
   hl.js keeps the most recent live snap in HL.last (offense or defense, HIGHLIGHTS on or off; not kicks, online or the tutorial game). Read-only, as the highlights.
   ↺ REPLAY chip next to MENU before the snap, and REPLAY LAST PLAY on the final screen. The viewer reuses the highlights' drawing (hl.js hlG through render()) at the
   play's own speed: AGAIN, SLOW (half speed), SAVE OR SEND, CLOSE (back to exactly where you were). While it is open the field takes no taps and no clock runs.
   SAVE OR SEND: the play once more at normal speed, recorded from an offscreen canvas that stacks the game's field canvases (the field, the figures, the top layer),
   with the caption and a PIXEL PIGSKIN mark drawn on it, plus 1 s of the last frame. MediaRecorder: video/mp4 when supported (iPhone/iPad), else webm; at most
   1280 px wide, about 2.5 Mbps. Then the share sheet (navigator.share with the file) or, without one, a download. iOS wants a tap for the share sheet: if it is refused,
   the button becomes SHARE VIDEO and shares on the next tap. ---------- */
const RPL={el:null,raf:0,spd:1,rec:null,file:null,state:'',from:null,bq:false};   /* v4.99 (#206 F): bq = the replay is shown BEHIND QB (kept for the session) */
const rplBqOk=()=>{try{const c=HL.rp&&HL.rp.mode==='last'?HL.rp.L[0]:HL.last;return !!c&&!c.nw&&!c.dfo&&!!GMD&&!(OL&&OL.on)&&!(G&&G.online)}catch(e){return false}};   /* your own snap (not DEFENSE ONLY, not online): the behind camera can draw it */
const rplBqWant=()=>{try{return RPL.bq&&!!HL.rp&&HL.rp.mode==='last'&&!!RPL.el&&RPL.el.classList.contains('on')&&rplBqOk()}catch(e){return false}};
function rplView(on){RPL.bq=on;HL.rp&&(HL.rp.cam=null);rplViews()}
const rplHas=()=>!!(HL.last&&HL.last.g&&HL.last.g===G&&G&&!(OL&&OL.on)&&!G.online&&(HL.last.nw?n3Game()&&n3RplOk():!n3Game()&&HL.last.fr&&HL.last.fr.length>1));   /* v5.70 (#413): NEW's last play too (nw = its film, n3.js n3Rpl...); one viewer */
/* v6.43 (#748): CLOSE stands in the replay's own row of buttons, yellow; the chip at the top left is gone (on a big screen nobody saw it, and on the final screen it wasn't there) */
function rplDraw(){document.body.classList.toggle('rplon',!!(RPL.el&&RPL.el.classList.contains('on')))}
function rplPost(){try{if(!rplHas())return;const post=$('post');if(!post||post.querySelector('#bRplP'))return;const rows=post.querySelectorAll('.row'),row=rows[rows.length-1];if(!row)return;
 const b=document.createElement('button');b.className='btn alt';b.id='bRplP';b.dataset.rpl='open';b.textContent='REPLAY LAST PLAY';row.insertBefore(b,row.firstChild)}catch(e){quiet('rpl:rplPost',e)}}
function rplOpen(){if(!rplHas()||HL.rp)return;const c=HL.last;
 RPL.from={scr:UI.scr||null,over:G.mode==='over'};RPL.spd=1;RPL.q=null;RPL.state='';RPL.file=null;RPL.say='';RPL.box=false;
 HL.rp={mode:'last',L:[c],i:0,t:0,last:performance.now(),cam:null,nw:!!c.nw};if(c.nw)n3RplStart(c);
 let e=$('rplov');if(!e){e=document.createElement('div');e.id='rplov';e.className='rplov';e.setAttribute('role','dialog');e.setAttribute('aria-label','Replay of the last play');(document.getElementById('app')||document.body).appendChild(e)}
 e.innerHTML=`<div class="hlcap rplcap" role="status">${hmEsc(c.cap||'LAST PLAY')}</div><div class="rplvw" role="group" aria-label="Watch it from" hidden></div><div class="row rplb">${RPL_MAIN()}</div>`;
 try{const g=$('gh').getBoundingClientRect(),k=e.firstElementChild;if(g.height&&k)k.style.top=Math.round(g.bottom+8)+'px'}catch(x){quiet('rpl:rplOpen',x)}   /* under the scoreboard, also on a computer */
 e.classList.toggle('rcol',!!c.nw);e.classList.add('on');RPL.el=e;rplViews();try{rplDraw()}catch(x){quiet('rpl:rplOpen',x)}
 if(RPL.from.over)show(null);
 cancelAnimationFrame(RPL.raf);RPL.raf=requestAnimationFrame(rplStep)}
/* v6.58 (#811), v6.77 (#940): the one list of cameras, at the left: PIXEL's two, or GRIDIRON's (n3.js n3RplList), filled once the pack plays the film */
const rplCams=()=>{const r=HL.rp;if(!r)return[];if(r.nw)return n3RplList();return rplBqOk()?[{id:'side',label:'SIDE',on:!RPL.bq},{id:'bq',label:'BEHIND QB',on:RPL.bq}]:[]};
function rplViews(){try{const e=RPL.el&&RPL.el.querySelector('.rplvw');if(!e)return;const L=rplCams();e.hidden=L.length<2;const f=document.activeElement,k=f&&e.contains(f)?f.dataset.rpl:'';e.innerHTML=L.map(q=>`<button type="button" class="btn xs ${q.on?'sel':'alt'}" data-rpl="cam:${hmEsc(q.id)}" aria-pressed="${!!q.on}">${hmEsc(q.label)}</button>`).join('');if(k){const q=e.querySelector(`[data-rpl="${k}"]`);if(q)q.focus({preventScroll:true})}}catch(e){quiet('rpl:rplViews',e)}}
/* the row at the right: AGAIN, SLOW, SAVE, CLOSE; SAVE opens its box in the same place: the video, TALL or WIDE, to keep or to send, and for the developer the play itself */
const RB=(a,t,x)=>`<button type="button" class="btn xs ${x||'alt'}" data-rpl="${a}">${t}</button>`;
const RPL_MAIN=()=>RB('again','AGAIN')+`<button type="button" class="btn xs ${RPL.spd<1?'sel':'alt'}" data-rpl="slow" aria-pressed="${RPL.spd<1}">SLOW</button>`+RB('box','SAVE')+RB('close','CLOSE',' ');
const rplCanSend=()=>{try{return!!(navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'])],'x.mp4',{type:'video/mp4'})]}))}catch(e){return false}};
const RPL_BOX=()=>{const t=rplTall(),c=HL.rp&&HL.rp.L[0],sh=(k,w,n)=>`<button type="button" class="btn xs ${t===k?'sel':'alt'}" data-rpl="shape:${k?'TALL':'WIDE'}" aria-pressed="${t===k}">${w}<small>${n}</small></button>`;
 return`<div class="rplsv" role="group" aria-label="Save the play"><b class="rplh">VIDEO</b><div class="rpl2">${sh(true,'TALL','phone')}${sh(false,'WIDE','computer')}</div><div class="rpl2">${RB('save','SAVE',' ')}${rplCanSend()?RB('share','SEND',' '):''}</div>${c&&c.nw&&devOn()?RB('film','COPY THE PLAY<small>for Claude</small>'):''}<p class="rplst" role="status">${RPL.say||''}</p>${RB('back','BACK')}</div>`};
function rplPanel(box,foc){const e=RPL.el&&RPL.el.querySelector('.rplb');if(!e)return;RPL.box=box;if(!box)RPL.say='';e.classList.toggle('bx',box);e.innerHTML=box?RPL_BOX():RPL_MAIN();const q=e.querySelector(foc||(box?'[data-rpl=save]':'[data-rpl=box]'));if(q)q.focus({preventScroll:true})}
const rplLen=()=>{const r=HL.rp;if(r&&r.nw)return n3RplLen();const fr=r&&r.L[0].fr;return fr?(fr[fr.length-1][0]||.1):.1};
function rplStep(now){const r=HL.rp;if(!r||r.mode!=='last')return;const dt=Math.min(.1,Math.max(0,(now-r.last)/1000));r.last=now;
 const T=rplLen(),V=RPL.rec?RPL.v:null;if(V)V.t+=dt;if(!(V&&V.t<V.lead))r.t=Math.min(T+1.2,r.t+dt*(RPL.rec?1:RPL.spd));if(r.nw&&!n3RplFrame(r.t))r.t=0;   /* NEW: drawn here, so a video frame is taken right after it; it waits while the players load */
 {const q=!!r.nw&&!RPL.rec&&r.t>1&&r.t<T-.05&&now-(RPL.tap||0)>2500;if(RPL.q!==(q&&!RPL.box)&&RPL.el){RPL.q=q&&!RPL.box;RPL.el.classList.toggle('rq',RPL.q)}}   /* v6.67 (#892, 3): the two columns of buttons lay over a catch near the sideline: while the play runs they go faint; a touch, the mouse or a key brings them back */
 if(RPL.rec){if(V.end==null&&V.t>=Math.max(V.min,V.lead+T+V.tail)&&r.t>=T+.9)V.end=V.t+(V.tall&&RPL_EC.im?RPL_EC.sec:0);if(V.end!=null&&V.card==null)V.card=V.end>V.t;rplComp();if(V.end!=null&&V.t>=V.end){const m=RPL.rec;RPL.rec=null;rplTallEnd();try{m.stop()}catch(e){/*fine: sound*/}}}
 RPL.raf=requestAnimationFrame(rplStep)}
for(const k of['pointerdown','pointermove','keydown'])addEventListener(k,()=>{if(RPL.el)RPL.tap=performance.now()},{capture:true,passive:true});
function rplAgain(){const r=HL.rp;if(!r)return;r.t=0;r.cam=null;r.last=performance.now()}
function rplSlow(b){RPL.spd=RPL.spd===1?.5:1;if(b){b.setAttribute('aria-pressed',RPL.spd<1?'true':'false');b.classList.toggle('sel',RPL.spd<1);b.classList.toggle('alt',RPL.spd===1)}}
function rplClose(){cancelAnimationFrame(RPL.raf);rplTallEnd();if(HL.rp&&HL.rp.nw)n3RplEnd();if(RPL.rec){try{VSND.stop()}catch(e){/*fine: sound*/}try{RPL.rec.onstop=null;RPL.rec.stop()}catch(e){/*fine: sound*/}RPL.rec=null}HL.rp=null;
 const e=$('rplov');if(e){e.classList.remove('on');e.innerHTML=''}
 const f=RPL.from;RPL.from=null;if(f&&f.over&&G&&G.mode==='over')show('post');try{rplDraw()}catch(e){quiet('rpl:rplClose',e)}if(f&&f.pz)f.pz()}
/* ----- the video ----- */
const RPL_W=1280;let RPL_C=null;
/* v5.78 (#479, owner: "do tall video") SHAPE: TALL (the default) = a 1080x1920 clip for Instagram, TikTok and Stories; WIDE = the video as before. Remembered on the phone.
   TALL, top to bottom (numbers for 1080 wide): the result and the situation (y 130-265), the play (RPT.y to RPT.y+RPT.h) between two thin lines, PIXEL PIGSKIN and FREE PHONE FOOTBALL; nothing under y 1620, where
   Instagram's own buttons are. PIXEL: 5 video pixels to a field pixel, following the ball. STADIUM: the 3D canvas itself gets the play box's shape while the video is made (rplTallBox), so BEHIND
   frames the play as on an upright screen; the screen shows it small in the middle meanwhile, and its size goes back at the end or on CLOSE. A phone that draws a frame in over 24 ms records 720x1280. Sound: vsnd.js (#535). */
/* v5.88 (#539) THE END CARD: a TALL video ends with one second of icons/endcard.webp (Art's title card). It is fetched at the tap on SAVE OR SEND; if it isn't here when the play is over, the video ends as before: nobody waits for it */
const RPL_EC={im:null,p:null,sec:1};
function rplCard(){if(RPL_EC.im||RPL_EC.p||typeof createImageBitmap!=='function'||!/^http/.test(location.protocol))return;RPL_EC.p=fetch('icons/endcard.webp').then(r=>{if(!r.ok)throw new Error('end card '+r.status);return r.blob()}).then(createImageBitmap).then(b=>{RPL_EC.im=b}).catch(()=>{RPL_EC.p=null})}   /* offline: the next video tries again */
const RPT={w:1080,H:1920,y:300,h:1170,css:540,px:5},RPT_K='pixelPigskin.vidShape';
const rplTall=()=>{try{return lsGet(RPT_K)!=='WIDE'}catch(e){return true}};
function rplShape(v){if(RPL.rec)return;if((v==='TALL')!==rplTall())RPL.file=null;try{lsSet(RPT_K,v)}catch(e){quiet('rpl:rplShape',e)}RPL.say='';rplPanel(true,`[data-rpl="shape:${v}"]`)}
function rplTallBox(on){for(const id of['n3gl','n3ov']){const e=document.getElementById(id);if(!e)continue;const s=e.style;if(!on){for(const k of['left','top','width','height','transform','transformOrigin'])s[k]='';continue}
  const p=e.parentNode,W=p.offsetWidth,H=p.offsetHeight,h=Math.round(RPT.css*RPT.h/RPT.w),k=Math.min(1,H/h);Object.assign(s,{width:RPT.css+'px',height:h+'px',left:Math.round((W-RPT.css)/2)+'px',top:Math.round((H-h)/2)+'px',transform:'scale('+k.toFixed(3)+')',transformOrigin:'50% 50%'})}}
function rplTallEnd(){if(!RPL.v||!RPL.v.box)return;RPL.v.box=0;rplTallBox(false);try{n3Size()}catch(e){quiet('rpl:rplTallEnd',e)}}
/* the caption in two lines: "Q2 · 4th & 8 · TOUCHDOWN" = the result, then the situation; a kick's is "Q1 · 39-yd field goal · GOOD" */
function rplCap2(cap){const p=String(cap||'LAST PLAY').split(' · ').map(x=>x.trim()).filter(Boolean);if(p.length<2)return[p[0]||'LAST PLAY',''];if(p.length>2&&!/&/.test(p[1]))return[p.slice(1).join(' '),p[0]];return[p[p.length-1],p.slice(0,-1).join(' · ')]}
function rplCompTall(){const nw=!!(HL.rp&&HL.rp.nw),V=RPL.v,W=V.w,k=W/RPT.w,H=Math.round(RPT.H*k);if(!RPL_C)RPL_C=document.createElement('canvas');if(RPL_C.width!==W||RPL_C.height!==H){RPL_C.width=W;RPL_C.height=H}
 const x=RPL_C.getContext('2d'),base=document.getElementById(nw?'n3gl':'c');if(!base)return;const bw=base.offsetWidth,bh=base.offsetHeight;if(!bw||!bh)return;
 x.setTransform(k,0,0,k,0,0);if(V.card&&RPL_EC.im){x.imageSmoothingEnabled=true;x.drawImage(RPL_EC.im,0,0,RPT.w,RPT.H);return}x.fillStyle='#0e1424';x.fillRect(0,0,RPT.w,RPT.H);x.save();x.beginPath();x.rect(0,RPT.y,RPT.w,RPT.h);x.clip();x.fillStyle='#2f6b2f';x.fillRect(0,RPT.y,RPT.w,RPT.h);
 if(nw){x.imageSmoothingEnabled=true;for(const id of['n3gl','n3ov']){const cv=document.getElementById(id);if(cv&&cv.width>1)try{x.drawImage(cv,0,RPT.y,RPT.w,RPT.h)}catch(e){quiet('rpl:rplCompTall',e)}}}
 else{x.imageSmoothingEnabled=false;const s=RPT.px*base.height/bh,cw=RPT.w/s,ch=RPT.h/s;   /* every pixel of the field is RPT.px video pixels, a whole number, so none is wider than its neighbour. s = page px to video px; cw, ch = the page px that fit in the box */
  let bx=bw/2,by=bh/2;try{const f=rplBall();if(f!=null){bx=f[0]*bw;by=f[1]*bh}}catch(e){quiet('rpl:rplCompTall',e)}
  const want=Math.max(0,Math.min(bw-cw,bx-cw/2));V.x=V.x==null?want:V.x+(want-V.x)*.12;const wy=Math.max(0,Math.min(bh-ch,by-ch/2));V.y=V.y==null?wy:V.y+(wy-V.y)*.08;
  x.translate(-Math.round(V.x*s),RPT.y-Math.round(V.y*s));x.scale(s,s);
  for(const id of['cbg','c','cfg','ctp']){const cv=document.getElementById(id);if(!cv||!cv.width||cv.width<2||!cv.offsetWidth)continue;x.save();
   try{x.drawImage(cv,cv.offsetLeft-base.offsetLeft,cv.offsetTop-base.offsetTop,cv.offsetWidth,cv.offsetHeight)}catch(e){quiet('rpl:rplCompTall',e)}x.restore()}}
 x.restore();x.fillStyle='#ffd400';x.fillRect(0,RPT.y-6,RPT.w,6);x.fillRect(0,RPT.y+RPT.h,RPT.w,6);
 const t=(s,y,px,font,col,w)=>{x.textAlign='center';x.textBaseline='alphabetic';let z=px;do{x.font=(w||'')+z+'px '+font;z-=2}while(x.measureText(s).width>RPT.w-100&&z>16);x.fillStyle=col;x.fillText(s,RPT.w/2,y)};
 const c=rplCap2(HL.rp&&HL.rp.L[0].cap);t(c[0].toUpperCase(),190,58,"'Press Start 2P', Atk, monospace",'#ffd400');if(c[1])t(c[1].toUpperCase(),262,42,'Atk, sans-serif','#ffffff','700 ');
 t('PIXEL PIGSKIN',1558,44,"'Press Start 2P', Atk, monospace",'#ffd400');t('FREE PHONE FOOTBALL',1612,34,'Atk, sans-serif','#ffffff','700 ');x.textAlign='start'}
/* the ball's place on the field canvas, [across, down], each 0 to 1 (PIXEL): from the recorded frames around the time on screen */
function rplBall(){const r=HL.rp,fr=r&&r.L[0].fr;if(!fr||!fr.length||r.cam==null)return null;let f=fr[0],f2=null;for(const q of fr){if(q[0]<=r.t+1e-6)f=q;else{f2=q;break}}f=hlMix(f,f2,r.t);
 if(rplBqWant())return[.5,.6];const px=(f[2]-r.cam)*PPY,c=v=>Math.max(0,Math.min(1,v));return[c((FLIP?W-px:px)/W),c((sy(f[3])-(FT-HR))/H)]}
function rplComp(){if(RPL.v&&RPL.v.tall)try{return rplCompTall()}catch(e){RPL.verr=String(e&&e.message||e);return}try{const nw=!!(HL.rp&&HL.rp.nw),base=document.getElementById(nw?'n3gl':'c');if(!base)return;const bw=base.offsetWidth,bh=base.offsetHeight;if(!bw||!bh)return;   /* v4.15: offset boxes (the play cam's CSS scale changes the bounding box) */
 const W=Math.min(RPL_W,Math.round(bw*(window.devicePixelRatio||1))),H=Math.round(W*bh/bw),k=W/bw;
 if(!RPL_C){RPL_C=document.createElement('canvas')}if(RPL_C.width!==W||RPL_C.height!==H){RPL_C.width=W;RPL_C.height=H}
 const x=RPL_C.getContext('2d');x.setTransform(1,0,0,1,0,0);x.fillStyle='#2f6b2f';x.fillRect(0,0,W,H);x.imageSmoothingEnabled=false;
 const z=(!nw&&typeof PC_CUR!=='undefined'&&PC_CUR.z>1)?PC_CUR:null;
 for(const id of nw?['n3gl','n3ov']:['cbg','c','cfg','ctp']){const cv=document.getElementById(id);if(!cv||!cv.width||cv.width<2||!cv.offsetWidth)continue;
  x.setTransform(1,0,0,1,0,0);if(z&&id!=='cbg'){x.translate(z.ox*k,z.oy*k);x.scale(z.z,z.z);x.translate(-z.ox*k,-z.oy*k)}
  try{x.drawImage(cv,(cv.offsetLeft-base.offsetLeft)*k,(cv.offsetTop-base.offsetTop)*k,cv.offsetWidth*k,cv.offsetHeight*k)}catch(e){quiet('rpl:rplComp',e)}}
 x.setTransform(1,0,0,1,0,0);
 const cap=HL.rp&&HL.rp.L[0].cap||'';const fs=Math.max(14,Math.round(H/22));x.font=`700 ${fs}px Atk, sans-serif`;x.textBaseline='top';
 const tw=x.measureText(cap).width;x.fillStyle='rgba(6,10,20,.82)';x.fillRect((W-tw)/2-12,10,tw+24,fs+14);x.fillStyle='#ffd400';x.fillText(cap,(W-tw)/2,17);
 const mk='PIXEL PIGSKIN',ms=Math.max(11,Math.round(H/34));x.font=`700 ${ms}px 'Press Start 2P', Atk, monospace`;const mw=x.measureText(mk).width;
 x.fillStyle='rgba(6,10,20,.6)';x.fillRect(W-mw-22,H-ms-20,mw+14,ms+12);x.fillStyle='#ffd400';x.fillText(mk,W-mw-15,H-ms-14)}catch(e){quiet('rpl:rplComp',e)}}
function rplMime(){try{if(typeof MediaRecorder==='undefined')return null;for(const m of['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'])if(MediaRecorder.isTypeSupported(m))return m}catch(e){quiet('rpl:rplMime',e)}return null}
const rplName=ext=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return'pigskin-play-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+'.'+ext};
/* what the box says; busy: nothing in it can be pressed until the video is made */
function rplSay(t,busy){RPL.say=t;const e=RPL.el&&RPL.el.querySelector('.rplsv');if(!e)return;e.querySelector('.rplst').textContent=t;for(const b of e.querySelectorAll('button:not([data-rpl=back])'))b.disabled=!!busy}
const NOVID=()=>rplSay('This device cannot make a video.',true);
function rplSave(send){RPL.send=!!send;if(RPL.file)return rplShare(true);if(RPL.rec)return;const mime=rplMime();
 if(!mime){rplTallEnd();NOVID();return}
 const tall=rplTall(),r0=HL.rp;if(tall)rplCard();rplTallEnd();RPL.v={tall,w:RPT.w,t:0,lead:tall?(r0&&r0.nw?.2:.8):0,tail:tall?1.2:1,min:tall?3.2:0,x:null,y:null,box:0};
 if(tall){r0.t=0;if(r0.nw){RPL.v.box=1;rplTallBox(true);n3RplFrame(0)}const q=performance.now();for(let i=0;i<4;i++)rplComp();try{RPL_C.getContext('2d').getImageData(0,0,1,1)}catch(e){quiet('rpl:rplSave',e)}RPL.v.ms=(performance.now()-q)/4;if(RPL.v.ms>24)RPL.v.w=720}
 rplComp();let st;try{st=RPL_C.captureStream(tall&&RPL.v.ms<11?60:30)}catch(e){rplTallEnd();NOVID();return}
 /* #535: the sound track (vsnd.js); without one, or if this phone can't record it, the video is silent, as before */
 let snd=null,am=null;const T0=rplLen(),R=r0&&r0.nw?N3R:null;try{am=VSND.mime(mime);const rl=R&&R.R&&R.R.reel;snd=am&&VSND.start(r0.L[0].cap,T0,RPL.v.lead,Math.max(RPL.v.min,RPL.v.lead+T0+RPL.v.tail)+(tall?RPL_EC.sec:0),R?{ev:rl&&rl.events,t0:R.t0}:{fr:r0.L[0].fr});if(snd)st.addTrack(snd)}catch(e){snd=null}
 const quiet=()=>{try{VSND.stop();if(snd)st.removeTrack(snd)}catch(e){/*fine: sound*/}snd=null},vb=tall?8000000:2500000;
 let m=null;if(snd)try{m=new MediaRecorder(st,{mimeType:am,videoBitsPerSecond:vb,audioBitsPerSecond:128000})}catch(e){quiet()}
 if(!m)try{m=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:vb})}catch(e){try{m=new MediaRecorder(st)}catch(x){rplTallEnd();NOVID();return}}
 const parts=[];m.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
 RPL.snd=!!snd;m.onstop=()=>{try{VSND.stop()}catch(e){/*fine: sound*/}try{st.getTracks().forEach(t=>t.stop())}catch(e){/*fine: sound*/}const type=(m.mimeType||mime).split(';')[0],ext=/mp4/.test(type)?'mp4':'webm';
  const blob=new Blob(parts,{type});RPL.file=new File([blob],rplName(ext),{type});RPL.blobN=blob.size;rplShare(false)};
 const r=HL.rp;r.t=0;r.cam=null;r.last=performance.now();RPL.rec=m;rplSay('Making the video...',true);try{m.start(250)}catch(e){RPL.rec=null;try{VSND.stop()}catch(x){/*fine: sound*/}rplTallEnd();NOVID()}}
/* SEND: the phone's share sheet (iOS wants a tap for it: then SEND once more); SAVE: a file */
async function rplShare(tap){const f=RPL.file;if(!f)return;
 if(RPL.send)try{await navigator.share({files:[f],title:'Pixel Pigskin',text:HL.last&&HL.last.cap||''});RPL.state='shared';rplSay('Sent.');return}
 catch(e){if(e&&e.name==='AbortError'){rplSay('Not sent.');return}if(!tap&&e&&e.name==='NotAllowedError'){rplSay('The video is ready. Tap SEND once more.');return}}
 try{const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);RPL.state='saved';rplSay('Saved as a file.')}catch(e){rplSay('It could not be saved.')}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rpl]');if(!b)return;e.preventDefault();const a=b.dataset.rpl;
 if(a.startsWith('cam:')){const k=a.slice(4);if(HL.rp&&HL.rp.nw)n3RplPick(k);else rplView(k==='bq')}else if(a.startsWith('shape:'))rplShape(a.slice(6));else if(a==='open')rplOpen();else if(a==='again')rplAgain();else if(a==='slow')rplSlow(b);else if(a==='box')rplPanel(true);else if(a==='back'){if(!RPL.rec)rplPanel(false)}else if(a==='film')n3FilmSend(b);else if(a==='save')rplSave(false);else if(a==='share')rplSave(true);else if(a==='close')rplClose()}catch(x){quiet('rpl:on click',x)}});

try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RPL,RPL_EC,RPL_CV:()=>RPL_C,rplCap2,rplTall})}catch(e){quiet('rpl:start',e)}})}catch(e){quiet('rpl:start',e)}
