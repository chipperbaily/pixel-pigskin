/* v5.45 (#353, PC EXHIBITION step 2 job D) NEW ON THE SCREEN. QUICK PLAY on a computer offers CLASSIC or NEW. NEW = the PC engine plays from the snap to the whistle
   (penew.js, Gameplay's) and the PC 3D view draws it, in the field's place; everything around the play (call sheet, DOWN BOX, banners, kicks, their drives,
   halftime, the final) is the game's own. Nothing of the play pack loads until the player picks NEW and kicks off.
   THE PACK: its own numbered folder beside the game, N3.dir = play3d/<N3.pack>/ (engine.js, view-data.js, view.js from D:\PigskinPC\pack). The game uses exactly
   that pack: "move the pack up" = change N3.pack (and N3.files' sizes) and copy the new folder. Offline: over http the files are kept in their own cache
   (N3.cache, not starting with pixel-pigskin-, which sw.js clears); only this pack's cache is kept. A file:// page loads them with plain script tags.
   CONTROLS (NEW, live play only; outside it the game's own keys and gp.js): keys 1-5 throw (Shift = lob), arrows / WASD move the QB or steer, Space or J jukes;
   the mouse: click a receiver's tag to throw to him, or drag from anywhere to aim a lob (PULL); a controller: the lab's in-play controls (throw scheme 3: hold a
   receiver's button to lock on, LT + stick adjusts, release throws; the left stick moves and steers; RT = lob). V or the CAMERA button: BEHIND / SIDE.
   Off in a NEW game (hidden, not broken): REPLAY LAST PLAY, HIGHLIGHTS, the replay recorder and play data (rpl.js, hl.js, rec.js, pda.js check n3Game()). */
const N3={label:'NEW',pack:7,files:[['engine.js',505176],['view-data.js',5475613],['view.js',1433149]],dl:'1.9 MB',key:'pixelPigskin.engine',cardKey:'pixelPigskin.n3Card',camKey:'pixelPigskin.n3Cam',
 ok:false,busy:null,err:'',v:null,ready:false,g:null,cv:null,ov:null,inp:null,st:null,evs:[],cam:'behind',keys:new Set(),q:[],ptr:null,aim:null,wgl:null,sz:'',fails:0};
N3.base=(IS_BETA&&/\/beta\//.test(location.pathname)?'../':'')+'play3d/';N3.dir=N3.base+N3.pack+'/';   /* beta/ reads the root's pack folder (one copy on the site) */N3.cache='pp3d-pack-'+N3.pack;
const N3_CREDIT='Player model: "American Football Player" by Hikky (Blend Swap), CC-BY 4.0. Motion: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu); Adobe Mixamo. three.js (MIT).';
const N3_SET={holdTime:.25,deadzone:.15,scheme:3,aimSens:1.25,stickCurve:'squared',aimAssist:1,hybridMax:2.5,aimStick:'left',camView:'behind',holdPower:false};   /* the lab's defaults, throw scheme 3 */
function n3Game(){try{return!!(G&&G.eng==='new')}catch(e){return false}}
/* a computer (a mouse and a wide window) with 3D graphics */
function n3CanOffer(){try{if(N3.wgl===null){const c=document.createElement('canvas');N3.wgl=!!(c.getContext('webgl2')||c.getContext('webgl'))}
 return N3.wgl&&((matchMedia('(pointer: fine)').matches&&innerWidth>=1000)||n3Touch())}catch(e){return false}}   /* v5.48 (#360): a phone or tablet with working 3D gets NEW too */
const n3Touch=()=>{try{return matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0&&!matchMedia('(pointer: fine)').matches}catch(e){return false}};
function n3Pick(){try{return n3CanOffer()&&localStorage.getItem(N3.key)==='new'?'new':'classic'}catch(e){return'classic'}}
function n3SetPick(v){try{localStorage.setItem(N3.key,v==='new'?'new':'classic')}catch(e){}}
/* the choice on the QUICK PLAY set-up (xh.js) */
function n3ChoiceHtml(text=true,btns=true){if(!n3CanOffer())return'';const n=n3Pick()==='new';   /* v5.49 (#364): the two buttons sit in the bottom bar beside KICK OFF (always on screen); the line stays above it */
 return`${btns?`<div class="row n3ch" role="group" aria-label="How to play"><button class="btn xs ${n?'alt':'sel'}" data-xh="engC" aria-pressed="${!n}">CLASSIC</button><button class="btn xs ${n?'sel':'alt'}" data-xh="engN" aria-pressed="${n}">${N3.label}</button></div>`:''}${text?`
 <div class="sm exl n3chl">CLASSIC: the game as you know it. ${N3.label}: the computer's new play engine on a 3D field (a ${N3.dl} download the first time).</div>`:''}`}
/* ---------- loading the pack ---------- */
const n3Http=()=>/^https?:$/.test(location.protocol);
function n3LdShow(t,p,err){let e=$('n3ld');if(!e){e=document.createElement('div');e.id='n3ld';e.setAttribute('role','dialog');e.setAttribute('aria-label','Loading');document.body.appendChild(e);
  e.addEventListener('click',x=>{const b=x.target.closest&&x.target.closest('[data-n3]');if(!b)return;const a=b.dataset.n3;if(a==='cancel')n3Cancel();else if(a==='classic'){n3LdHide();n3SetPick('classic');const f=N3.after;N3.after=null;if(f)f(true)}else if(a==='close')n3LdHide()})}
 e.innerHTML=err?`<div class="n3lb"><p>${hmEsc(t)}</p><div class="row"><button class="btn" data-n3="classic">PLAY CLASSIC</button><button class="btn alt" data-n3="close">BACK</button></div></div>`
  :`<div class="n3lb"><p>${hmEsc(t)}</p><div class="n3bar"><i style="width:${Math.round(clamp(p||0,0,1)*100)}%"></i></div><div class="row"><button class="btn alt" data-n3="cancel">CANCEL</button></div></div>`;e.hidden=false}
function n3LdHide(){const e=$('n3ld');if(e)e.hidden=true}
function n3Cancel(){const b=N3.busy;N3.busy=null;if(b&&b.ab)try{b.ab.abort()}catch(e){}n3LdHide()}
const n3Total=()=>N3.files.reduce((a,f)=>a+f[1],0);
/* one file: from its cache, else the network (kept in the cache); a file:// page gets null (a plain script tag loads it) */
async function n3Get(name,size,onp,sig){if(!n3Http())return null;const url=N3.dir+name;let c=null;
 try{if(window.caches)c=await window.caches.open(N3.cache)}catch(e){c=null}
 if(c){try{const h=await c.match(url);if(h){const t=await h.text();onp(size);return t}}catch(e){}}
 const r=await fetch(url,{signal:sig});if(!r.ok)throw new Error(name+': '+r.status);let t;
 if(r.body&&r.body.getReader){const rd=r.body.getReader(),parts=[];let n=0;for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);n+=x.value.length;onp(Math.min(n,size))}
  const u=new Uint8Array(n);let o=0;for(const p of parts){u.set(p,o);o+=p.length}t=new TextDecoder().decode(u)}else{t=await r.text();onp(size)}
 if(c)try{await c.put(url,new Response(t,{headers:{'Content-Type':'text/javascript'}}))}catch(e){}
 return t}
function n3Run(name,text){return new Promise((ok,no)=>{const s=document.createElement('script');s.dataset.n3=name;
 if(text!=null){s.textContent=text+'\n//# sourceURL='+N3.dir+name;try{document.head.appendChild(s);ok()}catch(e){no(e)}}
 else{s.src=N3.dir+name;s.onload=()=>ok();s.onerror=()=>no(new Error(name+' did not load'));document.head.appendChild(s)}})}
/* older packs' caches go (one version kept) */
function n3Tidy(){try{if(window.caches)window.caches.keys().then(ks=>ks.filter(k=>/^pp3d-pack-/.test(k)&&k!==N3.cache).forEach(k=>window.caches.delete(k))).catch(()=>{})}catch(e){}}
const n3PackOk=()=>{try{return typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.ver===1&&PPNEW.pack===N3.pack&&typeof PPNEW.view==='function'&&typeof PPNEW.play==='function'}catch(e){return false}};
/* load the pack, then go(): KICK OFF waits for it. A failure says so in one line and offers CLASSIC */
/* v5.47 (#361): WHICH PACK lives beside the game, in play3d/current.js (window.PP3D_CURRENT = {pack, files:[[name, bytes]...], dl}), not in this file:
   moving the pack up = copy play3d/<n>/ and edit current.js (the PC engine chat does it; tests/packcheck.js checks it). Read once per page, at the first NEW kickoff;
   offline (or a bad file) the last one read on this device is used (pixelPigskin.n3Pack), else the pack written above. */
const N3_CURK='pixelPigskin.n3Pack';
function n3Use(o){try{if(!o||!(+o.pack>0)||!Array.isArray(o.files)||!o.files.length)return false;const f=o.files.map(x=>[String(x[0]),Math.max(1,+x[1]||1)]);
 if(!['engine.js','view-data.js','view.js'].every(n=>f.some(x=>x[0]===n)))return false;
 N3.pack=+o.pack|0;N3.files=f;if(o.dl)N3.dl=String(o.dl);N3.dir=N3.base+N3.pack+'/';N3.cache='pp3d-pack-'+N3.pack;return true}catch(e){return false}}
function n3Current(){return new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;
  if(n3Use(window.PP3D_CURRENT)){try{lsSet(N3_CURK,JSON.stringify({pack:N3.pack,files:N3.files,dl:N3.dl}))}catch(e){}}else{try{n3Use(JSON.parse(lsGet(N3_CURK)||'null'))}catch(e){}}res()};
 try{window.PP3D_CURRENT=null;const s=document.createElement('script');s.src=N3.base+'current.js?t='+Date.now();s.onload=fin;s.onerror=fin;document.head.appendChild(s);setTimeout(fin,4000)}catch(e){fin()}})}
function n3Load(go){if(N3.ok&&n3PackOk()){go(false);return}if(N3.busy)return;N3.after=go;
 if(!N3.cur){N3.cur=1;const me0={};N3.busy=me0;n3LdShow(`Loading ${N3.label}…`,0);n3Current().then(()=>{if(N3.busy!==me0){N3.cur=0;return}N3.busy=null;n3Load(go)});return}
 const tot=n3Total(),done={},ab=typeof AbortController==='function'?new AbortController():null,me={ab};N3.busy=me;
 const prog=()=>{const n=Object.values(done).reduce((a,b)=>a+b,0);n3LdShow(`Loading ${N3.label}: the 3D field (${N3.dl}, the first time only)`,n/tot)};prog();
 (async()=>{for(const[f,sz]of N3.files){if(N3.busy!==me)return;if(f==='engine.js'&&typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.ver===1&&PPNEW.pack===N3.pack){done[f]=sz;continue}
   const t=await n3Get(f,sz,n=>{done[f]=n;prog()},ab&&ab.signal);if(N3.busy!==me)return;await n3Run(f,t);done[f]=sz;prog()}
  if(!n3PackOk())throw new Error('the play pack did not start');N3.ok=true;n3Tidy()})()
  .then(()=>{if(N3.busy!==me)return;N3.busy=null;n3LdHide();if(N3.ok)go(false)},e=>{if(N3.busy!==me)return;N3.busy=null;N3.err=String(e&&e.message||e);
   n3LdShow((navigator.onLine===false?'No connection: ':'')+`${N3.label} could not load (${N3.err}). You can play CLASSIC.`,0,true)})}
/* ---------- the 3D view in the field's place ---------- */
function n3Els(){if(N3.cv&&N3.cv.isConnected)return;const c=$('c'),p=c.parentNode;
 const a=document.createElement('canvas');a.id='n3gl';a.className='n3c';const o=document.createElement('canvas');o.id='n3ov';o.className='n3c n3ov';o.setAttribute('aria-hidden','true');
 const b=document.createElement('button');b.type='button';b.id='n3cam';b.className='btn xs alt';b.textContent='CAMERA';b.addEventListener('click',e=>{e.stopPropagation();n3Cam()});
 const pd=document.createElement('div');pd.id='n3pad';pd.setAttribute('role','group');pd.setAttribute('aria-label','Throw buttons');
 pd.innerHTML=N3_GLY.map((g,i)=>`<button type="button" class="n3pb n3p${g}" data-n3b="${i}" aria-label="Throw to ${['WR1','WR2','WR3','TE','RB'][i]}">${g}</button>`).join('');
 const sn=document.createElement('button');sn.type='button';sn.id='n3snap';sn.className='n3sn';sn.textContent='SNAP';sn.setAttribute('aria-label','Snap the ball');sn.hidden=true;   /* v5.51 (#369): one tap snaps the called play, like A on a controller (the drag back still works) */
 sn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});sn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(n3Pre())n3TouchSnap()});
 const th=document.createElement('button');th.type='button';th.id='n3thr';th.className='btn xs alt';th.hidden=true;th.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();n3ThrNext()});   /* v5.51 (#369): THROWS on the field: the same setting as SETTINGS > NEW: THROWS */
 const fl=document.createElement('button');fl.type='button';fl.id='n3flip';fl.className='btn xs alt';fl.hidden=true;fl.textContent='FLIP FIELD';fl.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();n3Flip()});   /* v5.54 (#379): FLIP FIELD (the SIDE camera from the other sideline); the pack's view flips only SIDE */
 const bn=document.createElement('div');bn.id='n3bn';bn.setAttribute('role','status');bn.hidden=true;   /* v5.51 (#369): the play result box (the field canvas's banner is under the 3D field) */
 const ct=$('ctp')||c;ct.after(a,o,b,pd,sn,th,fl,bn);a.hidden=o.hidden=b.hidden=true;N3.cv=a;N3.ov=o;
 a.addEventListener('pointerdown',n3Down);a.addEventListener('contextmenu',e=>e.preventDefault())}
function n3Teams(){const me=myC()||COLORS[0],oc=G.oc||(G.opp&&G.opp.col)||COLORS[1],nm=S.lg&&S.lg.teams[S.lg.me]?S.lg.teams[S.lg.me].name:S.name;
 return{off:{nm:String(nm||'HOME').toUpperCase(),lk:{c:me.c,d:me.d}},def:{nm:String(G.opp&&G.opp.name||'THEM').toUpperCase(),lk:{c:oc.c,d:oc.d}}}}
/* a NEW game started: make the view (its own canvas each game), get the players ready behind the loading box */
function n3Begin(){n3Drop();N3.g=G;N3.ready=false;n3Els();N3.cam=n3SetCam();N3.flip=n3SetFlip();
 let v;try{v=window.PPNEW.view(N3.cv,N3.ov,{teams:n3Teams(),quality:n3Qual(),shadows:n3Qual()==='HIGH',flip:!!N3.flip,cam:N3.cam})}catch(e){n3Broken(e);return}N3.v=v;
 if(!N3.inp)try{N3.inp=window.PPNEW.input()}catch(e){N3.inp=null}
 n3LdShow('Getting the players ready...',0);const g=G;
 v.prepare(p=>{if(N3.g===g)n3LdShow('Getting the players ready...',p)}).then(()=>{if(N3.g!==g||N3.v!==v)return;N3.ready=true;n3LdHide();n3Card()},e=>{if(N3.g===g)n3Broken(e)})}
/* no 3D after all (no WebGL, an error): this game goes on as CLASSIC, said in one line */
function n3Broken(e){N3.after=null;N3.err=String(e&&e.message||e);N3.fails++;try{if(G&&G.eng==='new')G.eng=null}catch(x){}n3Drop();n3LdShow(`The 3D field could not start (${N3.err}). This game goes on as CLASSIC.`,0,true)}
function n3Drop(){const v=N3.v;N3.v=null;N3.ready=false;N3.st=null;N3.evs=[];N3.g=null;N3.keys.clear();N3.q=[];N3.ptr=null;N3.aim=null;N3.tdir=null;N3.hold=null;
 if(v)try{v.dispose()}catch(e){}for(const id of['n3gl','n3ov','n3cam','n3pad','n3snap','n3thr','n3flip','n3bn']){const e=$(id);if(e)e.remove()}N3.cv=N3.ov=null}
function n3Vis(on){try{const ap=document.getElementById('app');if(ap&&ap.classList.contains('n3on')!==!!on)ap.classList.toggle('n3on',!!on)}catch(e){}for(const id of['n3gl','n3ov','n3cam']){const e=$(id);if(e&&e.hidden===on)e.hidden=!on}if(!on)for(const id of['n3snap','n3thr','n3flip','n3bn']){const e=$(id);if(e&&!e.hidden)e.hidden=true}if(on){const b=$('n3cam');if(b)b.textContent='CAMERA: '+(N3.cam==='side'?'SIDE':'BEHIND')}}
/* v5.54 (#383): CAMERA, FLIP FIELD and QUALITY are registry settings (set.js n3cam / n3flip / n3qual): the buttons on the field, SETTINGS > NEW and the set-up's MORE are the same settings */
const n3SetCam=()=>{try{return setGet('n3cam')==='side'?'side':'behind'}catch(e){return'behind'}},n3SetFlip=()=>{try{return!!setGet('n3flip')}catch(e){return false}};
const n3Qual=()=>{let v='';try{v=setGet('n3qual')}catch(e){}return v==='LOW'||v==='HIGH'?v:(n3Touch()?'LOW':'HIGH')};
function n3Cam(to){N3.cam=to==='side'||to==='behind'?to:(N3.cam==='side'?'behind':'side');try{setSet('n3cam',N3.cam)}catch(e){}try{if(N3.v)N3.v.camera(N3.cam)}catch(e){}n3Vis(!!(N3.cv&&!N3.cv.hidden))}
/* the first NEW game: one card with the controls */
function n3Card(){try{if(localStorage.getItem(N3.cardKey))return;localStorage.setItem(N3.cardKey,'1')}catch(e){return}let e=$('n3card');if(e)e.remove();e=document.createElement('div');e.id='n3card';e.setAttribute('role','dialog');e.setAttribute('aria-label',N3.label+' controls');
 e.innerHTML=n3Touch()?`<div class="n3lb"><h3>${N3.label}: THE CONTROLS</h3><p><b>Snap:</b> tap SNAP at the bottom right (or drag back from the QB and let go, as in CLASSIC; a run: tap RUN).</p>
 <p><b>Throw:</b> ${n3Pass()==='PULL'?'PULL: press on the QB or the right side and drag away from where the ball should go; let go to throw (short = bullet, far = lob).':'BUTTONS: tap a letter button (X Y B A RB) for a bullet, hold it for a lob; the tags show the same letters.'} You can also tap a receiver's tag.</p>
 <p><b>Move and run:</b> drag on the left side to move the QB and steer the runner · tap the right side to juke.</p><p>THROWS (the button under CAMERA, or SETTINGS): AUTO (PULL with the SIDE camera, BUTTONS with BEHIND), PULL or BUTTONS. Kicks use the 2D field.</p><div class="row"><button class="btn" data-n3c="ok">GOT IT</button></div></div>`:`<div class="n3lb"><h3>${N3.label}: THE CONTROLS</h3><p><b>Keyboard:</b> 1-5 throw to that receiver (Shift = lob) · arrows or WASD move the QB, then steer the runner · Space or J juke.</p>
 <p><b>Mouse:</b> click a receiver's tag to throw to him · drag to aim a lob where you let go.</p><p><b>Controller:</b> hold a receiver's button to lock on, LT + left stick adjusts, let go to throw (RT = lob) · left stick moves and steers · A jukes on a run.</p>
 <p>Before the snap, call plays as always. V or CAMERA: behind the QB or from the side. Kicks use the 2D field.</p><div class="row"><button class="btn" data-n3c="ok">GOT IT</button></div></div>`;
 e.addEventListener('click',x=>{if(x.target.closest&&x.target.closest('[data-n3c]'))e.remove()});document.body.appendChild(e)}
/* the finished play stays on screen until the next one is lined up; a kick, their drive or a CLASSIC snap clears it */
const N3_KICK=new Set(['kickoff','kick','kickaim','pbp','dcall','half','over','park']);
function n3Ev(ev){try{if(!PEN.p)return;if(PEN.p.state!==N3.st){N3.st=PEN.p.state;N3.evs=[]}for(const e of ev)N3.evs.push(e)}catch(e){}}
/* called from render0 each frame: true when the 3D field was drawn (the 2D field is skipped) */
function n3Frame(){try{
 if(!n3Game()||!GMD){if(N3.v||N3.g)n3Drop();return false}
 if(N3.g!==G){if(!n3PackOk()){if(!N3.busy&&!N3.err)n3Load(c=>{if(c)try{G.eng=null}catch(e){}});return false}n3Begin();return false}   /* a NEW game resumed before the pack loaded: load it (its snaps are CLASSIC until then) */
 if(!N3.v||!N3.ready||!penOn()){n3Vis(false);return false}
 const md=G.mode;if(N3_KICK.has(md)||PEN.cl||G.fake||G.kick){N3.st=null;N3.evs=[];n3Vis(false);return false}
 if(PEN.p&&PEN.p.state!==N3.st){N3.st=PEN.p.state;N3.evs=[]}
 const st=N3.st;if(!st){n3Vis(false);return false}
 n3Vis(true);const v=N3.v,sz=N3.cv.clientWidth+'x'+N3.cv.clientHeight;if(sz!==N3.sz){N3.sz=sz;try{v.resize()}catch(e){}}
 {const o=N3.ov,w=Math.round(o.clientWidth),h=Math.round(o.clientHeight);if(w>0&&h>0&&(o.width!==w||o.height!==h)){o.width=w;o.height=h}}   /* v5.49 (#364): the tag layer is drawn in its box's own px (it stayed 300x150 and was stretched: the 'huge' tags) */
 if(st.phase==='live'&&PEN.p&&PEN.p.state===st&&md==='live')n3Input(st);else{N3.q=[];N3.aim=null}
 /* v5.50 (#366): between plays NEW keeps CLASSIC's rhythm: when the next play is lined up, the men go straight to their spots (no walk-back huddle, no tap); the result banner and the play call keep their time */
 if(st.phase==='pre'&&st!==N3.preSt){N3.preSt=st;N3.preT=performance.now()}
 if(st.phase==='pre'&&N3.preSt===st&&performance.now()-N3.preT<1500)try{if(v.walking())v.hurry()}catch(e){}
 v.show(st,N3.evs,n3Marks(st));v.draw();n3Bits();return true}catch(e){N3.err=String(e&&e.message||e);try{n3Broken(e)}catch(x){}return false}}
function n3Qb(st){const q=st.qb,id=q&&typeof q==='object'?q.id:q;return st.players.find(p=>p.id===id)||st.players.find(p=>p.pos==='QB'&&p.side==='off')}
function n3Marks(st){const m={fdX:G&&G.fd!=null&&!G.pat?G.fd+10:null,showRoutes:st.phase==='pre'||st.phase==='live'&&!!st.ball&&(st.ball.state==='held'||st.ball.state==='air'),   /* v5.54 (#378): as CLASSIC and the lab: each receiver's route stays while the QB holds the ball, fades in the air (the view fades it), gone after the catch */
 glyphs:n3Touch()&&n3Pass()==='BUTTONS'?N3_GLY.slice():N3.inp&&N3.inp.glyphs?N3.inp.glyphs():['1','2','3','4','5']};if(N3.hold)m.holding=N3.hold;
 if(N3.aim){const q=n3Qb(st);m.aim={from:q?{x:q.x,y:q.y}:N3.aim,to:N3.aim,rings:[{x:N3.aim.x,y:N3.aim.y,r:1.6,active:true}]}}return m}
/* ---------- the controls in a NEW live play ---------- */
const n3Live=()=>!!(n3Game()&&N3.v&&N3.ready&&G.mode==='live'&&PEN.p&&!PEN.cl&&N3.st&&N3.st.phase==='live');
const N3_DIR={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
function n3Input(st){const qbB=st.ball&&st.ball.state==='held',qb=n3Qb(st),run=!!st.run||(!qbB&&st.ball&&st.ball.state==='carried');
 const acts=N3.q;N3.q=[];let pad=false;
 if(N3.inp)try{const o=N3.inp.poll({phase:'live',settings:N3_SET,now:performance.now()/1000,dt:ANIM_DT||1/60,world:Object.assign({los:st.los},PEN.p.sim.info),run,qbBall:qbB,aimDir:(x,y)=>N3.v.aimDir(x,y)});
  pad=!!(N3.inp.mode&&N3.inp.mode()==='pad');
  for(const a of o.actions){if(a.t==='SNAP'||a.t==='HOT')continue;if(!pad&&(a.t==='QBMOVE'||a.t==='STEER'))continue;acts.push(a)}}catch(e){}
 if(!pad||N3.keys.size||N3.tdir){let kx=0,ky=0;for(const k of N3.keys){const d=N3_DIR[k];if(d){kx+=d[0];ky+=d[1]}}const f=kx||ky?N3.v.aimDir(kx,ky):N3.tdir?N3.tdir:{x:0,y:0};
  if(run||!qbB)acts.push({t:'STEER',x:f.x,y:f.y});else acts.push({t:'QBMOVE',x:f.x,y:f.y})}
 for(const a of acts)INP.pack(a)}
/* keys in a NEW live play are the pack's, before the game's own handlers (registered here, ahead of qsui.js / p4-loop.js); V turns the camera any time in a NEW game */
addEventListener('keydown',e=>{try{if(!n3Game()||!N3.v)return;if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;const k=e.key.length===1?e.key.toLowerCase():e.key.toLowerCase();
 if(k==='v'&&!e.repeat&&N3.ready){n3Cam();e.preventDefault();e.stopImmediatePropagation();return}
 if(!n3Live())return;
 const ti='12345'.indexOf(k)>=0?'12345'.indexOf(k):'!@#$%'.indexOf(e.key);
 if(ti>=0){if(!e.repeat)N3.q.push({t:'THROW',target:ti,kind:e.shiftKey?'lob':'bullet'})}
 else if(k===' '||k==='j'){if(!e.repeat)N3.q.push({t:'JUKE'})}
 else if(N3_DIR[k])N3.keys.add(k);
 else if(k==='shift')return;
 else return;
 e.preventDefault();e.stopImmediatePropagation()}catch(x){}},true);
addEventListener('keyup',e=>{try{const k=e.key.toLowerCase();if(N3_DIR[k]&&N3.keys.has(k)){N3.keys.delete(k);if(n3Live()){e.preventDefault();e.stopImmediatePropagation()}}}catch(x){}},true);
addEventListener('blur',()=>{N3.keys.clear()});
/* the mouse on the 3D field: a click on a receiver's tag throws to him; a drag aims a lob where it is let go (PULL) */
/* v5.48 (#360) TOUCH (and the mouse too): with the QB holding the ball, a tap on a tag throws and a drag aims a lob (as before); once the ball is run or caught,
   a finger held and dragged steers the runner toward where it moved (STEER, as the arrows), and a quick tap jukes */
function n3Down(e){if(e.pointerType==='touch'){n3TDown(e);return}if(!n3Live()||e.button!==0)return;e.preventDefault();e.stopPropagation();const st=N3.st,held=!!(st&&st.ball&&st.ball.state==='held');
 N3.ptr={x:e.clientX,y:e.clientY,id:e.pointerId,run:!held,t0:performance.now(),mv:false};try{N3.cv.setPointerCapture(e.pointerId)}catch(x){}}
function n3AimAt(e){const P=N3.ptr,st=N3.st;if(!P||!st)return null;const dx=e.clientX-P.x,dy=e.clientY-P.y,L=Math.hypot(dx,dy);if(L<10)return null;const qb=n3Qb(st);if(!qb)return null;
 const d=N3.v.aimDir(dx/L,dy/L),yd=clamp(L*.09,4,55);return{x:qb.x+d.x*yd,y:qb.y+d.y*yd}}
addEventListener('pointermove',e=>{const P=N3.ptr;if(!P||e.pointerId!==P.id)return;e.stopPropagation();if(P.touch){n3TMove(e,P);return}
 if(P.run){const dx=e.clientX-P.x,dy=e.clientY-P.y,L=Math.hypot(dx,dy);if(L>14){P.mv=true;try{N3.tdir=N3.v.aimDir(dx/L,dy/L)}catch(x){}}return}
 N3.aim=n3AimAt(e)},true);
addEventListener('pointerup',e=>{const P=N3.ptr;if(!P||e.pointerId!==P.id)return;e.stopPropagation();if(P.touch){n3TUp(e,P);return}
 if(P.run){N3.ptr=null;N3.tdir=null;if(!P.mv&&performance.now()-P.t0<300&&n3Live())N3.q.push({t:'JUKE'});return}
 const to=n3AimAt(e);N3.ptr=null;N3.aim=null;if(!n3Live())return;const st=N3.st;
 if(to){N3.q.push({t:'THROW_AT',x:to.x,y:to.y,kind:'lob'});return}
 /* a click: the nearest receiver's tag on screen (the targets in the pack's order) */
 try{const r=N3.cv.getBoundingClientRect(),k=N3.ov.width/(r.width||1),mx=(e.clientX-r.left)*k,my=(e.clientY-r.top)*k,T=st.targets||[];let best=-1,bd=60*k;
  T.forEach((id,i)=>{const p=st.players.find(q=>q.id===(id&&id.id||id));if(!p)return;const s=N3.v.project(p.x,p.y,2.2);if(!s||s.hide)return;const d=Math.hypot(s.x-mx,s.y-my);if(d<bd){bd=d;best=i}});
  if(best>=0)N3.q.push({t:'THROW',target:best,kind:'bullet'})}catch(x){}},true);
addEventListener('pointercancel',e=>{if(N3.ptr&&e.pointerId===N3.ptr.id){N3.ptr=null;N3.aim=null;N3.tdir=null;N3.hold=null}},true);
/* a snap press while the men walk in: straight to their spots first (the lab's rule) */
{const s0=snap;snap=function(t){try{if(n3Game()&&N3.v&&N3.ready&&N3.v.walking()){N3.v.hurry();return}}catch(e){}return s0.apply(this,arguments)}}

/* ---------- v5.49 (#364) TOUCH: the lab's phone controls (claude/pixel-pigskin-prompt-3d-phone-pass.md, lab v1.11-v1.17), carried over as they are there.
   SNAP: tap SNAP (bottom right), or drag back (away from the end zone you attack) and let go, as in CLASSIC; with PULL the same drag goes on into the throw.
   THROWS (SETTINGS > THROWS, setGet('n3pass')): AUTO = PULL with the SIDE camera, BUTTONS with BEHIND (it follows the camera); or PULL, or BUTTONS.
   PULL: press on the QB (70 px) or the right 40% and drag away from the target; 140 px = 40 yd downfield / 17.6 across, at most 6 yd back, under 14 px nothing,
   landing within 15 yd = bullet, beyond = lob. BUTTONS: the pad's diamond at the bottom right while the QB holds the ball (X Y B A, RB above = WR1 WR2 WR3 TE RB),
   tap = bullet, hold 0.25 s = lob; the tags show the same letters. Any mode: a tap on a tag = bullet, held = lob. The left 60%: a stick (QB move, then steer);
   the right 40% after the throw or on a run: a tap = juke. ---------- */
const N3_GLY=['X','Y','B','A','RB'],N3_TK={pull:140,min:14,down:40,across:30,back:6,bullet:15,qbR:70,left:.6,tap:300,hold:250,snap:30,tag:36};   /* v5.54 (#380): across 17.6 -> 30 yd: a full pull reaches either sideline from the middle (CLASSIC has no cap); down stays 40 */
const n3PassSet=()=>{try{return setGet('n3pass')||'AUTO'}catch(e){return'AUTO'}};
const n3Pass=()=>{const v=n3PassSet();return v==='AUTO'?(N3.cam==='side'?'PULL':'BUTTONS'):v};
const n3Pre=()=>!!(n3Game()&&N3.v&&N3.ready&&G&&G.mode==='presnap'&&G.poss==='me'&&!G.pat&&N3.cv&&!N3.cv.hidden&&!(typeof PC!=='undefined'&&PC.on));
function n3Scr(x,y,z){try{const r=N3.cv.getBoundingClientRect(),k=N3.ov.width/(r.width||1),s=N3.v.project(x,y,z||0);if(!s||s.hide)return null;return{x:r.left+s.x/k,y:r.top+s.y/k}}catch(e){return null}}
function n3TagAt(cx,cy){const st=N3.st;if(!st)return-1;const T=st.targets||[];let best=-1,bd=N3_TK.tag;
 T.forEach((id,i)=>{const p=st.players.find(q=>q.id===(id&&id.id||id));if(!p)return;const s=n3Scr(p.x,p.y,2.2);if(!s)return;const d=Math.hypot(s.x-cx,s.y-cy);if(d<bd){bd=d;best=i}});return best}
function n3Land(P,cx,cy){const st=N3.st,q=st&&n3Qb(st);if(!q)return null;const dx=P.x-cx,dy=P.y-cy,L=Math.hypot(dx,dy);if(L<N3_TK.min)return null;
 const f=N3.v.aimDir(dx/L,dy/L),k=Math.min(L,N3_TK.pull)/N3_TK.pull;let ax=f.x*N3_TK.down*k;const ay=f.y*N3_TK.across*k;if(ax<-N3_TK.back)ax=-N3_TK.back;
 const d=Math.hypot(ax,ay);return{x:q.x+ax,y:q.y+ay,kind:d<=N3_TK.bullet?'bullet':'lob',yd:Math.round(d)}}
/* the snap from a touch: the men walk in first (the lab's rule), then the called play */
function n3TouchSnap(){try{const go=()=>{if(G&&G.mode==='presnap')snap(G.rn?'run':'pass')};
 if(N3.v&&N3.v.walking()){N3.v.hurry();let n=0;const t=setInterval(()=>{if(!N3.v||n++>80){clearInterval(t);return}if(!N3.v.walking()){clearInterval(t);go()}},40);return}go()}catch(e){}}
function n3TDown(e){const pre=n3Pre();if(!pre&&!n3Live())return;e.preventDefault();e.stopPropagation();
 const r=N3.cv.getBoundingClientRect(),right=e.clientX-r.left>r.width*N3_TK.left,st=N3.st,q=st&&n3Qb(st),qs=q&&n3Scr(q.x,q.y,1.2),onQb=!!qs&&Math.hypot(qs.x-e.clientX,qs.y-e.clientY)<N3_TK.qbR;
 const P={id:e.pointerId,x:e.clientX,y:e.clientY,t0:performance.now(),mv:false,touch:true};
 if(pre){P.k='snap';P.pull=n3Pass()==='PULL'&&(onQb||right)}
 else{const held=st.ball&&st.ball.state==='held';
  if(held){const tg=n3TagAt(e.clientX,e.clientY);if(tg>=0){P.k='tag';P.tg=tg;N3.hold={target:tg}}else if(n3Pass()==='PULL'&&(onQb||right))P.k='pull';else P.k=right?'tap':'stick'}
  else P.k=right?'juke':'stick'}
 N3.ptr=P;try{N3.cv.setPointerCapture(e.pointerId)}catch(x){}}
function n3TMove(e,P){const dx=e.clientX-P.x,dy=e.clientY-P.y,L=Math.hypot(dx,dy);if(L>N3_TK.min)P.mv=true;
 if(P.k==='snap'){if(L>=N3_TK.snap){let f=null;try{f=N3.v.aimDir(dx/L,dy/L)}catch(x){}if(f&&f.x<-.3){P.k=P.pull?'pullpre':'snapped';n3TouchSnap()}}return}
 if(P.k==='stick'){if(L>N3_TK.min)try{N3.tdir=N3.v.aimDir(dx/L,dy/L)}catch(x){}else N3.tdir=null;return}
 if(P.k==='pull'||P.k==='pullpre'){if(n3Live()){P.k='pull';N3.aim=n3Land(P,e.clientX,e.clientY)}return}
 if(P.k==='tag'&&N3.hold)N3.hold.lob=performance.now()-P.t0>=N3_TK.hold}
function n3TUp(e,P){N3.ptr=null;N3.tdir=null;const dt=performance.now()-P.t0,live=n3Live();
 if(P.k==='tag'){N3.hold=null;if(live)N3.q.push({t:'THROW',target:P.tg,kind:dt>=N3_TK.hold?'lob':'bullet'});return}
 if(P.k==='pull'||P.k==='pullpre'){const to=live?n3Land(P,e.clientX,e.clientY):null;N3.aim=null;if(to)N3.q.push({t:'THROW_AT',x:to.x,y:to.y,kind:to.kind});return}
 if(!P.mv&&dt<N3_TK.tap&&live){const st=N3.st,held=st&&st.ball&&st.ball.state==='held';
  if(held){const tg=n3TagAt(e.clientX,e.clientY);if(tg>=0)N3.q.push({t:'THROW',target:tg,kind:'bullet'})}else if(P.k==='juke'||P.k==='stick')N3.q.push({t:'JUKE'})}}
/* the BUTTONS pad: tap = bullet, hold = lob (a held button marks its receiver's tag) */
const n3PadOn=()=>{try{return n3Touch()&&n3Live()&&n3Pass()==='BUTTONS'&&N3.st.ball&&N3.st.ball.state==='held'}catch(e){return false}};
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-n3b]');if(!b)return;e.preventDefault();e.stopPropagation();if(!n3Live())return;
 const i=+b.dataset.n3b;N3.padP={id:e.pointerId,i,t0:performance.now()};N3.hold={target:i};b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(x){}},true);
addEventListener('pointerup',e=>{const P=N3.padP;if(!P||e.pointerId!==P.id)return;e.preventDefault();e.stopPropagation();N3.padP=null;N3.hold=null;
 try{document.querySelectorAll('#n3pad .on').forEach(x=>x.classList.remove('on'))}catch(x){}const dt=performance.now()-P.t0;if(n3Live())N3.q.push({t:'THROW',target:P.i,kind:dt>=N3_TK.hold?'lob':'bullet'})},true);
setInterval(()=>{try{const P=N3.padP;if(P&&N3.hold)N3.hold.lob=performance.now()-P.t0>=N3_TK.hold}catch(e){}},50);
/* the controls on the field obey the overlays (ctl.js): the camera button and the pad hide under MENU, SETTINGS, a sheet, a card or the loading box */
{const a0=ctlApply;ctlApply=function(){try{const card=!!(document.getElementById('n3card')||document.querySelector('#n3ld:not([hidden])'));ctlWant('n3cam',!card);ctlWant('n3pad',!card&&n3PadOn())}catch(e){}return a0.apply(this,arguments)}}
/* v5.51 (#369): the SNAP button (before the snap, touch), the THROWS chip under CAMERA (touch, not during a play) and the result box, each frame */
/* FLIP FIELD: the pack's view takes flip when it is made, so a flip makes the view again (the models are already loaded: about a second, behind the loading box); saved on this device */
function n3Flip(to){if(N3.busyFlip||(G&&G.mode==='live'&&N3.v))return;N3.flip=typeof to==='boolean'?to:!N3.flip;try{setSet('n3flip',N3.flip?1:0)}catch(e){}if(!N3.v||!n3Game())return;
 if(typeof N3.v.flip==='function'){try{N3.v.flip(N3.flip);return}catch(e){}}   /* view L3D 1.38+: v.flip() */
 N3.busyFlip=1;try{n3Begin()}finally{N3.busyFlip=0}}
/* SETTINGS > NEW rows (the same settings as the field's buttons) */
function n3CamRow(){const v=N3.v?N3.cam:n3SetCam();return stRow('n3cw','CAMERA',[['behind','BEHIND'],['side','SIDE']].map(x=>`<button class="btn xs ${x[0]===v?'sel':'alt'}" data-n3cs="${x[0]}" aria-pressed="${x[0]===v}">${x[1]}</button>`).join(''),'BEHIND: from behind the QB. SIDE: from the sideline, like TV. Also the CAMERA button on the field.')}
function n3FlipRow(){const v=N3.v?!!N3.flip:n3SetFlip();return stRow('n3fw','FLIP FIELD',[['1','ON'],['0','OFF']].map(x=>`<button class="btn xs ${(x[0]==='1')===v?'sel':'alt'}" data-n3fs="${x[0]}" aria-pressed="${(x[0]==='1')===v}">${x[1]}</button>`).join(''),'With the SIDE camera: watch from the other sideline, so your offense goes the other way on the screen. Also the FLIP FIELD button on the field.')}
function n3QualRow(){const v=n3Qual();return stRow('n3lw','QUALITY',[['LOW','LOW'],['HIGH','HIGH']].map(x=>`<button class="btn xs ${x[0]===v?'sel':'alt'}" data-n3ql="${x[0]}" aria-pressed="${x[0]===v}">${x[1]}</button>`).join(''),'The 3D field\'s detail. LOW is smoother on a phone; HIGH adds shadows. It starts with the next NEW game.')}
document.addEventListener('click',e=>{try{const t=e.target.closest&&e.target.closest('[data-n3cs],[data-n3fs],[data-n3ql]');if(!t)return;
 if(t.dataset.n3cs)n3Cam(t.dataset.n3cs);else if(t.dataset.n3fs)n3Flip(t.dataset.n3fs==='1');else if(t.dataset.n3ql){try{setSet('n3qual',t.dataset.n3ql)}catch(x){}}
 try{styRedraw()}catch(x){}try{if(typeof GPZ!=='undefined'&&GPZ.on)pzSetDraw()}catch(x){}try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){}}catch(x){}});
function n3ThrNext(){const o=['AUTO','PULL','BUTTONS'],v=o[(o.indexOf(n3PassSet())+1)%3];try{setSet('n3pass',v)}catch(e){}n3Bits()}
function n3BnHtml(b){const E=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const ls=b.sub?String(b.sub).split('\n'):[];
 return `<b style="color:${E(b.col||'#fff')}">${E(b.t)}</b>`+ls.map((l,i)=>`<i class="${i?'n3bk':''}">${E(l)}</i>`).join('')+(b.dl||[]).map((l,i)=>`<i class="n3bd${i?'':' n3bk'}">${E(l)}</i>`).join('')}
/* v5.54 (#378): the result box shows for CASUAL's sliding results too (they slide into the DOWN BOX on the 2D field, which the 3D field covers): that was the owner's missing box */
/* v5.54 (#386): SNAP sits left of the leftmost of PLAY CALL / RUN, bottoms lined up, 12 px apart (it covered RUN on the owner's iPhone in CASUAL) */
function n3SnapPlace(sn){try{let L=Infinity,B=0;for(const id of['bPlay','bRun']){const e=$(id);if(!e||e.hidden||e.closest('[data-ctl-off]')||getComputedStyle(e).display==='none')continue;const r=e.getBoundingClientRect();if(r.width<2)continue;if(r.left<L)L=r.left;if(r.bottom>B)B=r.bottom}
 const ap=$('app').getBoundingClientRect(),k=L===Infinity?null:{r:Math.round(ap.right-L+12),b:Math.round(ap.bottom-B)};const key=k?k.r+','+k.b:'';if(sn.dataset.at===key)return;sn.dataset.at=key;
 if(k){sn.style.right=k.r+'px';sn.style.bottom=k.b+'px'}else{sn.style.right='';sn.style.bottom=''}}catch(e){}}
function n3Bits(){try{const t=n3Touch(),sn=$('n3snap'),th=$('n3thr'),bn=$('n3bn');
 if(sn){const on=t&&n3Pre();if(sn.hidden===on)sn.hidden=!on;if(on)n3SnapPlace(sn)}
 {const f=$('n3flip');if(f){const on=N3.cam==='side'&&G&&G.mode!=='live';if(f.hidden===on)f.hidden=!on;f.classList.toggle('sel',!!N3.flip);f.setAttribute('aria-pressed',N3.flip?'true':'false')}}
 if(th){const on=t&&G&&G.mode!=='live';if(th.hidden===on)th.hidden=!on;const tx='THROWS: '+n3PassSet();if(th.textContent!==tx)th.textContent=tx}
 if(bn){const b=G&&G.mode==='banner'&&G.bn,on=!!(b&&!(b.pre>0)&&!b.tdc&&b.t);if(on){const k=b.t+'|'+b.sub+'|'+(b.dl||[]).join('|')+'|'+b.col;if(bn.dataset.k!==k){bn.dataset.k=k;bn.innerHTML=n3BnHtml(b)}}if(bn.hidden===on)bn.hidden=!on}}catch(e){}}
{const a0=ctlApply;ctlApply=function(){try{const card=!!(document.getElementById('n3card')||document.querySelector('#n3ld:not([hidden])'));ctlWant('n3snap',!card);ctlWant('n3thr',!card);ctlWant('n3flip',!card);ctlWant('n3bn',!card)}catch(e){}return a0.apply(this,arguments)}}
/* v5.52 (#370): QB TYPE, NEW only, saved with the team (S.qbt): POCKET (as before) / HYBRID / SCRAMBLER / DUAL. Pack 11+ reads it (teams.me.qbType, penew.js); CLASSIC ignores it */
const N3_QBT=[['POCKET','6.4','most accurate, slow'],['HYBRID','7.0','a bit of both'],['SCRAMBLER','7.8','runs well, a little less accurate'],['DUAL','8.4','runs best, least accurate']];
const n3QbType=()=>{try{const v=S&&S.qbt;return N3_QBT.some(x=>x[0]===v)?v:'POCKET'}catch(e){return'POCKET'}};
function n3QbRow(){const v=n3QbType(),old=(N3.pack|0)<11;
 return stRow('n3qw','QB TYPE',N3_QBT.map(x=>`<button class="btn xs ${x[0]===v?'sel':'alt'}" data-n3q="${x[0]}" aria-pressed="${x[0]===v}">${x[0]}</button>`).join(''),'Your QB in a NEW game (CLASSIC is not changed). '+N3_QBT.map(x=>x[0]+' '+x[1]+' yd/s: '+x[2]).join(' · ')+'. A faster QB runs better and throws a little worse, more so on the move.'+(old?' Needs play pack 11 or later.':''))}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-n3q]');if(!b||!S)return;S.qbt=b.dataset.n3q;try{save()}catch(x){}
 document.querySelectorAll('[data-n3q]').forEach(x=>{const on=x.dataset.n3q===S.qbt;x.classList.toggle('sel',on);x.classList.toggle('alt',!on);x.setAttribute('aria-pressed',on?'true':'false')})}catch(x){}});
/* v5.53 (#374): SEND LAST PLAY: in a NEW game MENU offers the last play's film (penew.js PEN.film, pack 11+) to the share sheet, else the clipboard, else a file; one line says which */
const n3FilmOk=()=>{try{return!!(n3Game()&&PEN.film&&PEN.film.txt)}catch(e){return false}};
function n3FilmSend(){const o=$('pzfm');if(o)o.textContent='Sending...';penFilmShare().then(r=>{const m={shared:'Sent.',copied:'Copied: paste it in the PC engine chat.',saved:'Saved as a file.',none:'Not sent.'}[r]||'Not sent.';const e=$('pzfm');if(e)e.textContent=m},()=>{const e=$('pzfm');if(e)e.textContent='Not sent.'})}
/* SETTINGS > THROWS (set.js row n3pass) */
function n3PassRow(){return stRow('n3pw','THROWS',styBtns('data-n3p',n3PassSet(),[['AUTO','AUTO'],['PULL','PULL'],['BUTTONS','BUTTONS']]),'For the NEW engine on a touch screen. AUTO: PULL with the SIDE camera, BUTTONS with the BEHIND camera. PULL: drag away from the target. BUTTONS: X Y B A RB, tap = bullet, hold = lob.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-n3p]');if(!b)return;setSet('n3pass',b.dataset.n3p);try{styRedraw()}catch(x){}try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){}}catch(x){}});
