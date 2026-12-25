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
function rplView(b){RPL.bq=!RPL.bq;HL.rp&&(HL.rp.cam=null);if(b){b.textContent=RPL.bq?'SIDE':'BEHIND QB';b.setAttribute('aria-label',RPL.bq?'Show the replay from the side':'Show the replay from behind the QB')}}
const rplHas=()=>!!(HL.last&&HL.last.g&&HL.last.g===G&&G&&!(OL&&OL.on)&&!G.online&&(HL.last.nw?n3Game()&&n3RplOk():!n3Game()&&HL.last.fr&&HL.last.fr.length>1));   /* v5.70 (#413): NEW's last play too (nw = its film, n3.js n3Rpl...); one viewer */
/* the chip (ghUpdate, every frame) */
function rplDraw(){try{const b=document.getElementById('bRpl');if(!b)return;const op=!!(RPL.el&&RPL.el.classList.contains('on'));   /* v4.37 (owner): while the replay is open the REPLAY chip is a yellow CLOSE and the other game buttons go away (body.rplon) */
 document.body.classList.toggle('rplon',op);if(b.dataset.t0==null)b.dataset.t0=b.innerHTML;const want=op?'CLOSE':b.dataset.t0;if(b.innerHTML!==want)b.innerHTML=want;b.dataset.rpl=op?'close':'open';b.setAttribute('aria-label',op?'Close the replay':'Replay the last play');
 const on=op||!!(G&&G.mode==='presnap'&&rplHas()&&!HL.rp&&(typeof UI==='undefined'||!UI.scr));ctlWant('bRpl',on);if(on){const m=document.getElementById('bMenu'),r=m&&m.getBoundingClientRect();if(r&&r.width){const L=Math.round(r.left)+'px',T=Math.round(r.bottom+36)+'px',Wd=Math.round(r.width)+'px';if(b.style.left!==L)b.style.left=L;if(b.style.top!==T)b.style.top=T;if(b.style.minWidth!==Wd)b.style.minWidth=Wd}}}catch(e){}}   /* v4.28: REPLAY sits under MENU (owner) */
function rplPost(){try{if(!rplHas())return;const post=$('post');if(!post||post.querySelector('#bRplP'))return;const rows=post.querySelectorAll('.row'),row=rows[rows.length-1];if(!row)return;
 const b=document.createElement('button');b.className='btn alt';b.id='bRplP';b.dataset.rpl='open';b.textContent='REPLAY LAST PLAY';row.insertBefore(b,row.firstChild)}catch(e){}}
function rplOpen(){if(!rplHas()||HL.rp)return;const c=HL.last;
 RPL.from={scr:UI.scr||null,over:G.mode==='over'};RPL.spd=1;RPL.state='';RPL.file=null;
 HL.rp={mode:'last',L:[c],i:0,t:0,last:performance.now(),cam:null,nw:!!c.nw};if(c.nw)n3RplStart(c);
 let e=$('rplov');if(!e){e=document.createElement('div');e.id='rplov';e.className='rplov';e.setAttribute('role','dialog');e.setAttribute('aria-label','Replay of the last play');(document.getElementById('app')||document.body).appendChild(e)}
 e.innerHTML=`<div class="hlcap rplcap" role="status">${hmEsc(c.cap||'LAST PLAY')}</div><div class="row rplb"><button type="button" class="btn xs alt" data-rpl="again">AGAIN</button><button type="button" class="btn xs alt" data-rpl="slow" aria-pressed="false">SLOW</button>${rplBqOk()?`<button type="button" class="btn xs alt" data-rpl="view" aria-label="${RPL.bq?'Show the replay from the side':'Show the replay from behind the QB'}">${RPL.bq?'SIDE':'BEHIND QB'}</button>`:''}${c.nw?`<button type="button" class="btn xs alt" data-rpl="cam">CAMERA: ${n3RplCamN()}</button>`:''}<button type="button" class="btn xs" data-rpl="save">SAVE OR SEND</button>${c.nw?'<button type="button" class="btn xs alt" data-rpl="film" aria-label="Send the play as a file, for the developer">PLAY FILE</button>':''}</div>`;
 e.classList.add('on');RPL.el=e;try{rplDraw()}catch(x){}
 if(RPL.from.over)show(null);
 cancelAnimationFrame(RPL.raf);RPL.raf=requestAnimationFrame(rplStep)}
const rplLen=()=>{const r=HL.rp;if(r&&r.nw)return n3RplLen();const fr=r&&r.L[0].fr;return fr?(fr[fr.length-1][0]||.1):.1};
function rplStep(now){const r=HL.rp;if(!r||r.mode!=='last')return;const dt=Math.min(.1,Math.max(0,(now-r.last)/1000));r.last=now;
 const T=rplLen();r.t=Math.min(T+1.2,r.t+dt*(RPL.rec?1:RPL.spd));if(r.nw&&!n3RplFrame(r.t))r.t=0;   /* NEW: drawn here, so a video frame is taken right after it; it waits while the players load */
 if(RPL.rec){rplComp();if(r.t>=T+1){const m=RPL.rec;RPL.rec=null;try{m.stop()}catch(e){}}}
 RPL.raf=requestAnimationFrame(rplStep)}
function rplAgain(){const r=HL.rp;if(!r)return;r.t=0;r.cam=null;r.last=performance.now()}
function rplSlow(b){RPL.spd=RPL.spd===1?.5:1;if(b){b.setAttribute('aria-pressed',RPL.spd<1?'true':'false');b.classList.toggle('sel',RPL.spd<1);b.classList.toggle('alt',RPL.spd===1)}}
function rplClose(){cancelAnimationFrame(RPL.raf);if(HL.rp&&HL.rp.nw)n3RplEnd();if(RPL.rec){try{RPL.rec.onstop=null;RPL.rec.stop()}catch(e){}RPL.rec=null}HL.rp=null;
 const e=$('rplov');if(e){e.classList.remove('on');e.innerHTML=''}
 const f=RPL.from;RPL.from=null;if(f&&f.over&&G&&G.mode==='over')show('post');try{rplDraw()}catch(e){}}
/* ----- the video ----- */
const RPL_W=1280;let RPL_C=null;
function rplComp(){try{const nw=!!(HL.rp&&HL.rp.nw),base=document.getElementById(nw?'n3gl':'c');if(!base)return;const bw=base.offsetWidth,bh=base.offsetHeight;if(!bw||!bh)return;   /* v4.15: offset boxes (the play cam's CSS scale changes the bounding box) */
 const W=Math.min(RPL_W,Math.round(bw*(window.devicePixelRatio||1))),H=Math.round(W*bh/bw),k=W/bw;
 if(!RPL_C){RPL_C=document.createElement('canvas')}if(RPL_C.width!==W||RPL_C.height!==H){RPL_C.width=W;RPL_C.height=H}
 const x=RPL_C.getContext('2d');x.setTransform(1,0,0,1,0,0);x.fillStyle='#2f6b2f';x.fillRect(0,0,W,H);x.imageSmoothingEnabled=false;
 const z=(!nw&&typeof PC_CUR!=='undefined'&&PC_CUR.z>1)?PC_CUR:null;
 for(const id of nw?['n3gl','n3ov']:['cbg','c','cfg','ctp']){const cv=document.getElementById(id);if(!cv||!cv.width||cv.width<2||!cv.offsetWidth)continue;
  x.setTransform(1,0,0,1,0,0);if(z&&id!=='cbg'){x.translate(z.ox*k,z.oy*k);x.scale(z.z,z.z);x.translate(-z.ox*k,-z.oy*k)}
  try{x.drawImage(cv,(cv.offsetLeft-base.offsetLeft)*k,(cv.offsetTop-base.offsetTop)*k,cv.offsetWidth*k,cv.offsetHeight*k)}catch(e){}}
 x.setTransform(1,0,0,1,0,0);
 const cap=HL.rp&&HL.rp.L[0].cap||'';const fs=Math.max(14,Math.round(H/22));x.font=`700 ${fs}px Atk, sans-serif`;x.textBaseline='top';
 const tw=x.measureText(cap).width;x.fillStyle='rgba(6,10,20,.82)';x.fillRect((W-tw)/2-12,10,tw+24,fs+14);x.fillStyle='#ffd400';x.fillText(cap,(W-tw)/2,17);
 const mk='PIXEL PIGSKIN',ms=Math.max(11,Math.round(H/34));x.font=`700 ${ms}px 'Press Start 2P', Atk, monospace`;const mw=x.measureText(mk).width;
 x.fillStyle='rgba(6,10,20,.6)';x.fillRect(W-mw-22,H-ms-20,mw+14,ms+12);x.fillStyle='#ffd400';x.fillText(mk,W-mw-15,H-ms-14)}catch(e){}}
function rplMime(){try{if(typeof MediaRecorder==='undefined')return null;for(const m of['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'])if(MediaRecorder.isTypeSupported(m))return m}catch(e){}return null}
const rplName=ext=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return'pigskin-play-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+'.'+ext};
function rplBtn(t,dis){try{const b=RPL.el&&RPL.el.querySelector('[data-rpl="save"],[data-rpl="share"]');if(b){b.textContent=t;b.disabled=!!dis}return b}catch(e){return null}}
function rplSave(){if(RPL.file)return rplShare(true);if(RPL.rec)return;const mime=rplMime();
 if(!mime){rplBtn('VIDEO NOT SUPPORTED ON THIS DEVICE',true);return}
 rplComp();let st;try{st=RPL_C.captureStream(30)}catch(e){rplBtn('VIDEO NOT SUPPORTED ON THIS DEVICE',true);return}
 let m;try{m=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:2500000})}catch(e){try{m=new MediaRecorder(st)}catch(x){rplBtn('VIDEO NOT SUPPORTED ON THIS DEVICE',true);return}}
 const parts=[];m.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
 m.onstop=()=>{try{st.getTracks().forEach(t=>t.stop())}catch(e){}const type=(m.mimeType||mime).split(';')[0],ext=/mp4/.test(type)?'mp4':'webm';
  const blob=new Blob(parts,{type});RPL.file=new File([blob],rplName(ext),{type});RPL.blobN=blob.size;rplShare(false)};
 const r=HL.rp;r.t=0;r.cam=null;r.last=performance.now();RPL.rec=m;rplBtn('MAKING VIDEO…',true);try{m.start(250)}catch(e){RPL.rec=null;rplBtn('VIDEO NOT SUPPORTED ON THIS DEVICE',true)}}
async function rplShare(tap){const f=RPL.file;if(!f)return;
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Pixel Pigskin',text:HL.last&&HL.last.cap||''});RPL.state='shared';rplBtn('SHARED');return}}
 catch(e){if(e&&e.name==='AbortError'){rplBtn('SHARE VIDEO');return}if(!tap&&e&&e.name==='NotAllowedError'){const b=rplBtn('SHARE VIDEO');if(b)b.dataset.rpl='share';return}}
 try{const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);RPL.state='saved';rplBtn('SAVED')}catch(e){rplBtn('COULD NOT SAVE')}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rpl]');if(!b)return;e.preventDefault();const a=b.dataset.rpl;
 if(a==='open')rplOpen();else if(a==='again')rplAgain();else if(a==='slow')rplSlow(b);else if(a==='view')rplView(b);else if(a==='cam')b.textContent='CAMERA: '+n3RplCam();else if(a==='film')n3FilmSend(b);else if(a==='save')rplSave();else if(a==='share')rplShare(true);else if(a==='close')rplClose()}catch(x){}});
