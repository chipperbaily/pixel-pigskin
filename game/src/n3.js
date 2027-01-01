/* v5.45 (#353, PC EXHIBITION step 2 job D) NEW ON THE SCREEN. SCRIMMAGE on a computer offers CLASSIC or NEW. NEW = the PC engine plays from the snap to the whistle
   (penew.js, Gameplay's) and the PC 3D view draws it, in the field's place; everything around the play (call sheet, DOWN BOX, banners, kicks, their drives,
   halftime, the final) is the game's own. Nothing of the play pack loads until the player picks NEW and kicks off.
   THE PACK: its own numbered folder beside the game, N3.dir = play3d/<N3.pack>/ (engine.js, view-data.js, view.js from D:\PigskinPC\pack). The game uses exactly
   that pack: "move the pack up" = change N3.pack (and N3.files' sizes) and copy the new folder. Offline: over http the files are kept in their own cache
   (N3.cache, not starting with pixel-pigskin-, which sw.js clears); only this pack's cache is kept. A file:// page loads them with plain script tags.
   CONTROLS (NEW, live play only; outside it the game's own keys and gp.js): keys 1-5 throw (Shift = lob), arrows / WASD move the QB or steer, Space or J jukes;
   the mouse: click a receiver's tag to throw to him, or drag from anywhere to aim a lob (PULL); a controller: the lab's in-play controls (throw scheme 3: hold a
   receiver's button to lock on, LT + stick adjusts, release throws; the left stick moves and steers; RT = lob). V or MENU > CAMERA: BEHIND / SIDE.
   Since v5.78 (#442) HIGHLIGHTS, the recorder and play data work in a STADIUM game too, on the pack's films (below; rec.js). */
const N3={label:'GRIDIRON',old:'PIXEL',pack:31,files:[['engine.js',626212],['view-data.js',3364871],['view.js',1495237],['sprite.js',197886]],dl:'1.9 MB',key:'pixelPigskin.engine',cardKey:'pixelPigskin.n3Card',camKey:'pixelPigskin.n3Cam',
 ok:false,busy:null,err:'',v:null,ready:false,g:null,cv:null,ov:null,inp:null,st:null,evs:[],cam:'behind',keys:new Set(),q:[],ptr:null,aim:null,wgl:null,sz:'',fails:0};
const N3_BT=(()=>{try{return IS_BETA&&/\/beta\//.test(location.pathname)}catch(e){return false}})(),N3_CP=N3_BT?'pp3d-beta-':'pp3d-pack-';   /* v5.93 (#607): beta names its own pack (beta/play3d/current.js) and keeps it in its own cache, so neither page can move or drop the other's */
N3.base=(N3_BT?'../':'')+'play3d/';N3.dir=N3.base+N3.pack+'/';   /* beta/ reads the root's pack folders (one copy on the site) */N3.cache=N3_CP+N3.pack;
const N3_CREDIT='Player model: "American Football Player" by Hikky (Blend Swap), CC-BY 4.0. Motion: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu); Adobe Mixamo. three.js (MIT).';
const N3_SET={holdTime:.25,get deadzone(){return PADS.dz()},get scheme(){return PADS.face()?1:3},get lobBy(){return PADS.face()?'HOLD':'RT'},   /* v5.93 (#596): THROW STYLE and STICK DEAD ZONE (padset.js) */
 aimSens:1.25,stickCurve:'squared',aimAssist:1,hybridMax:2.5,aimStick:'left',camView:'behind',get holdPower(){return PADS.power()}};   /* the lab's defaults, throw scheme 3 */
function n3Game(){try{return!!(G&&G.eng==='new')}catch(e){return false}}
/* a computer (a mouse and a wide window) with 3D graphics */
function n3CanOffer(){try{if(N3.wgl===null){const c=document.createElement('canvas');N3.wgl=!!(c.getContext('webgl2')||c.getContext('webgl'))}
 return ((matchMedia('(pointer: fine)').matches&&innerWidth>=760)||n3Touch())}catch(e){return false}}   /* v5.64 (#420 step 3): without working 3D graphics NEW is still offered, drawn with SPRITES (n3Look) */   /* v5.48 (#360): a phone or tablet with working 3D gets NEW too */
const n3Touch=()=>{try{return matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0&&!matchMedia('(pointer: fine)').matches}catch(e){return false}};
/* v5.64 (#420 step 3, #393): LOOK = what the men are drawn as: 3D (the pack's view.js + view-data.js) or SPRITES (its sprite.js with CLASSIC's own figures and uniforms: a small
   download, no 3D graphics needed). Any LOOK with any CAMERA; same engine, same plays. One registry setting (set.js n3look). A device without WebGL gets SPRITES. */
/* v6.38 (#699): which way a stick or the arrow keys point on the field: up = the way the camera looks (view 1.84); an older view has only aimDir. Pulls keep aimDir, in the view */
const n3Stick=(x,y)=>(N3.v.stickDir||N3.v.aimDir).call(N3.v,x,y);
const n3Look=()=>{try{n3CanOffer();if(!N3.wgl)return'spr';return setGet('n3look')==='3d'?'3d':'spr'}catch(e){return'spr'}};
const n3Need=(f,look)=>f==='engine.js'||(look==='spr'?f==='sprite.js':f==='view.js'||f==='view-data.js');
const n3Files=look=>N3.files.filter(f=>n3Need(f[0],look));
/* v5.73 (#439 stage A): ONE ENGINE SETTING for the whole game (SETTINGS > PLAY > ENGINE, set.js 'engine'): STADIUM (stored 'new') or PIXEL (stored 'classic'). Every place that starts a game asks here:
   n3Start(go) loads the play pack first when the setting is STADIUM, and n3Eng() is what goes into EXH.eng. A mode STADIUM can't play yet starts as PIXEL and says so once (n3Tell). */
function n3Pick(){try{return n3CanOffer()&&setGet('engine')==='new'?'new':'classic'}catch(e){return'classic'}}
/* v5.85 (#532, owner's answer c): RANKED stays on PIXEL for now: a GRIDIRON player reads it there (DAILY has its own choice, v6.29) */
const n3OnOld=()=>n3Pick()==='new'?`<div class="n3old">Plays on ${N3.old}</div>`:'';
const n3Eng=()=>n3Pick()==='new'&&n3PackOk()?'new':null;
function n3Start(go,own){if((own||n3Pick())==='new')n3Load(old=>go(old));else go()}   /* own: the engine this game keeps (KNOCKOUT), whatever the setting says now */
/* the STADIUM settings show when it is the engine, or this game runs on it */
const n3SetOn=()=>EGO.eng()==='new';
const n3QpOn=()=>n3CanOffer();
function n3QpNote(){try{return n3QpOn()&&n3Pick()==='new'&&!n3PackOk()&&!lsGet(N3_CURK)?`<div class="sm exl xhdl">${N3.label} is a one-time download, at the first kickoff.</div>`:''}catch(e){return''}}
const N3_SOON=[[()=>G.tut,null],[()=>G.rk,'RANKED'],[()=>G.online||OL.on,'ONLINE GAMES'],[()=>(G.trn||TRN.on)&&!TRN.flip,null],[()=>G.trn||TRN.on,'!Playing defense uses ',' for now.'],[()=>G.dfo,'DEFENSE ONLY']];
/* a league game that is not on STADIUM: why, once for each reason (v5.80, #439) */
function n3TellLg(){const lg=lgEngOf(S)==='new',k='pixelPigskin.n3ToldLg',l=(lsGet(k)||'').split(','),w=lg?'scr':'old';if(!lg&&n3Pick()!=='new'||l.includes(w))return;lsSet(k,l.concat(w).filter(Boolean).join());
 notice(lg?`This league is on ${N3.label}, which can't run on this screen; this game uses ${N3.old}`:`This league is on ${N3.old}. You can change it between seasons in the league's settings`)}
function n3Tell(){try{if(!G||n3Game())return;if(!G.exh&&!G.trn&&!G.tut&&!G.online&&!OL.on&&!G.dfo&&!G.rk){n3TellLg();return}if(n3Pick()!=='new')return;const m=N3_SOON.find(x=>x[0]());if(!m||!m[1])return;const k='pixelPigskin.n3Told',l=(localStorage.getItem(k)||'').split(','),w=m[1].replace(/^!The |^the | uses $/g,'');if(l.includes(w))return;localStorage.setItem(k,l.concat(w).filter(Boolean).join());
  notice(m[1][0]==='!'?m[1].slice(1)+N3.old+(m[2]||''):`${N3.label} is coming to ${m[1]}; this game uses ${N3.old}`)}catch(e){quiet('n3:n3Tell',e)}}
onGameStart('tell',{after(){setTimeout(n3Tell,0)}});
{const d0=dfoStart;dfoStart=function(){const r=d0.apply(this,arguments);setTimeout(n3Tell,0);return r}}
/* ---------- loading the pack ---------- */
/* v6.42 (#734, owner: 'show incomplete quick word when incomplete'): the pack says INCOMPLETE on the field where the ball comes down, so the result box doesn't say it again (b.wf, p4-bnr.js; #681: once) */
const n3SaidInc=()=>{try{const e=N3.evs.filter(e=>e.type==='INCOMPLETE').pop();return!!e&&e.why!=='BATTED'}catch(e){return false}};
const n3Http=()=>/^https?:$/.test(location.protocol);
function n3LdShow(t,p,err){let e=$('n3ld');if(!e){e=document.createElement('div');e.id='n3ld';($('app')||document.body).appendChild(e);
  e.addEventListener('click',x=>{const b=x.target.closest&&x.target.closest('[data-n3]');if(!b)return;const a=b.dataset.n3;if(a==='cancel')n3Cancel();else if(a==='classic'){n3LdHide();const f=N3.after;N3.after=null;if(f)f(true)}else if(a==='close')n3LdHide()})}
 const w=Math.round(clamp(p||0,0,1)*100);
 e.innerHTML=err?QBOX.html({t:'That did not work',p:t,b:[['PLAY '+N3.old,'data-n3="classic"'],['BACK','data-n3="close"']]}):QBOX.html({t:'Getting '+N3.label+' ready',x:`<div class="qbg"><i style="width:${w}%"></i><u style="left:${w}%"></u></div><p>${hmEsc(t)}</p>`,b:[['CANCEL','data-n3="cancel"',' ']]});e.hidden=false}
/* v6.56 (#808): Escape is its CANCEL or BACK */
addEventListener('keydown',x=>{if(x.key!=='Escape')return;const e=$('n3ld'),b=e&&!e.hidden&&e.querySelector('[data-n3=cancel],[data-n3=close]');if(!b)return;x.preventDefault();x.stopImmediatePropagation();b.click()},true);
function n3LdHide(){const e=$('n3ld');if(e)e.hidden=true}
function n3Cancel(){const b=N3.busy;N3.busy=null;if(b&&b.ab)try{b.ab.abort()}catch(e){/*fine: nothing to stop*/}n3LdHide()}
const n3Total=look=>n3Files(look).reduce((a,f)=>a+f[1],0);
/* one file: from its cache, else the network (kept in the cache); a file:// page gets null (a plain script tag loads it) */
async function n3Get(name,size,onp,sig){if(!n3Http())return null;const url=N3.dir+name;let c=null;
 try{if(window.caches)c=await window.caches.open(N3.cache)}catch(e){c=null}
 if(c){try{const h=await c.match(url);if(h){const t=await h.text();onp(size);return t}}catch(e){quiet('n3:n3Get',e)}}
 const r=await fetch(url,{signal:sig});if(!r.ok)throw new Error(name+': '+r.status);let t;
 if(r.body&&r.body.getReader){const rd=r.body.getReader(),parts=[];let n=0;for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);n+=x.value.length;onp(Math.min(n,size))}
  const u=new Uint8Array(n);let o=0;for(const p of parts){u.set(p,o);o+=p.length}t=new TextDecoder().decode(u)}else{t=await r.text();onp(size)}
 if(c)try{await c.put(url,new Response(t,{headers:{'Content-Type':'text/javascript'}}))}catch(e){quiet('n3:n3Get',e)}
 return t}
function n3Run(name,text){return new Promise((ok,no)=>{const s=document.createElement('script');s.dataset.n3=name;
 if(text!=null){s.textContent=text+'\n//# sourceURL='+N3.dir+name;try{document.head.appendChild(s);ok()}catch(e){no(e)}}
 else{s.src=N3.dir+name;s.onload=()=>ok();s.onerror=()=>no(new Error(name+' did not load'));document.head.appendChild(s)}})}
/* older packs' caches go (one version kept) */
function n3Tidy(){try{if(window.caches)window.caches.keys().then(ks=>ks.filter(k=>k.startsWith(N3_CP)&&k!==N3.cache).forEach(k=>window.caches.delete(k))).catch(()=>{})}catch(e){quiet('n3:n3Tidy',e)}}
const n3PackOk=(look=n3Look())=>{try{return typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.ver===1&&PPNEW.pack===N3.pack&&typeof PPNEW[look==='spr'?'spriteView':'view']==='function'&&typeof PPNEW.play==='function'}catch(e){return false}};
/* load the pack, then go(): KICK OFF waits for it. A failure says so in one line and offers CLASSIC */
/* v5.47 (#361): WHICH PACK lives beside the game, in play3d/current.js (window.PP3D_CURRENT = {pack, files:[[name, bytes]...], dl}), not in this file:
   moving the pack up = copy play3d/<n>/ and edit current.js (the PC engine chat does it; tests/packcheck.js checks it). Read once per page, at the first NEW kickoff;
   offline (or a bad file) the last one read on this device is used (pixelPigskin.n3Pack), else the pack written above. */
const N3_CURK='pixelPigskin.n3Pack';
function n3Use(o){try{if(!o||!(+o.pack>0)||!Array.isArray(o.files)||!o.files.length)return false;const f=o.files.map(x=>[String(x[0]),Math.max(1,+x[1]||1)]);
 if(!['engine.js','view-data.js','view.js'].every(n=>f.some(x=>x[0]===n)))return false;
 N3.pack=+o.pack|0;N3.files=f;if(o.dl)N3.dl=String(o.dl);N3.dir=N3.base+N3.pack+'/';N3.cache=N3_CP+N3.pack;return true}catch(e){return false}}
function n3Current(){return new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;
  if(n3Use(window.PP3D_CURRENT)){try{lsSet(N3_CURK,JSON.stringify({pack:N3.pack,files:N3.files,dl:N3.dl}))}catch(e){/*fine: storage*/}}else{try{n3Use(JSON.parse(lsGet(N3_CURK)||'null'))}catch(e){quiet('n3:fin',e)}}res()};
 const get=(src,no)=>{const s=document.createElement('script');s.src=src+'current.js?t='+Date.now();s.onload=()=>window.PP3D_CURRENT?fin():no();s.onerror=no;document.head.appendChild(s)};
 try{window.PP3D_CURRENT=null;if(N3_BT)get('play3d/',()=>get(N3.base,fin));else get(N3.base,fin);setTimeout(fin,4000)}catch(e){fin()}})}
function n3Load(go){const look=n3Look();if(n3PackOk(look)){go(false);return}if(N3.busy)return;N3.after=go;
 if(!N3.cur){N3.cur=1;const me0={};N3.busy=me0;n3LdShow('Then your game starts.',0);n3Current().then(()=>{if(N3.busy!==me0){N3.cur=0;return}N3.busy=null;n3Load(go)});return}
 const tot=n3Total(look),done={},ab=typeof AbortController==='function'?new AbortController():null,me={ab};N3.busy=me;
 const prog=()=>{const n=Object.values(done).reduce((a,b)=>a+b,0);n3LdShow('Then your game starts. Only the first time.',n/tot)};prog();
 (async()=>{if(look==='spr'&&!N3.files.some(f=>f[0]==='sprite.js'))throw new Error('this play pack has no SPRITES look');
  for(const[f,sz]of n3Files(look)){if(N3.busy!==me)return;if(f==='engine.js'&&typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.ver===1&&PPNEW.pack===N3.pack){done[f]=sz;continue}
   const t=await n3Get(f,sz,n=>{done[f]=n;prog()},ab&&ab.signal);if(N3.busy!==me)return;await n3Run(f,t);done[f]=sz;prog()}
  if(!n3PackOk(look))throw new Error('the play pack did not start');N3.ok=true;n3Tidy()})()
  .then(()=>{if(N3.busy!==me)return;N3.busy=null;n3LdHide();if(N3.ok)go(false)},e=>{if(N3.busy!==me)return;N3.busy=null;N3.err=String(e&&e.message||e);quiet('n3:load',e);
   n3LdShow((navigator.onLine===false?'No connection: ':'')+`${N3.label} could not load. You can play ${N3.old}.`,0,true)})}
/* ---------- the 3D view in the field's place ---------- */
function n3Els(){if(N3.cv&&N3.cv.isConnected)return;const c=$('c'),p=c.parentNode;
 const a=document.createElement('canvas');a.id='n3gl';a.className='n3c';const o=document.createElement('canvas');o.id='n3ov';o.className='n3c n3ov';o.setAttribute('aria-hidden','true');
 const ct=$('ctp')||c;ct.after(a,o,...OSC.els());a.hidden=o.hidden=true;N3.cv=a;N3.ov=o;
 a.addEventListener('pointerdown',n3Down);a.addEventListener('contextmenu',e=>e.preventDefault())}
/* v5.85 (#532 4): the jerseys as worn, after TEAM COLOR AUTO-FIX, so the two teams never look alike */
const n3Worn=(side,col)=>{try{const u=uniOf(side),c=u&&u.jersey&&u.jersey.main;return c?{c,d:col.d&&jClose(c,col.d)<12?col.c:col.d}:col}catch(e){return col}};
function n3Teams(){const me=n3Worn('me',myC()||COLORS[0]),oc=n3Worn('opp',G.oc||(G.opp&&G.opp.col)||COLORS[1]),nm=S.lg&&S.lg.teams[S.lg.me]?S.lg.teams[S.lg.me].name:S.name;
 return{off:{nm:String(nm||'HOME').toUpperCase(),lk:{c:me.c,d:me.d}},def:Object.assign({nm:String(G.opp&&G.opp.name||'THEM').toUpperCase(),lk:{c:oc.c,d:oc.d}},homeAway()?{home:true}:{})}}   /* v5.90 (#569 5): both end zones wear the home team's name (pack 48 reads home) */
/* a NEW game started: make the view (its own canvas each game), get the players ready behind the loading box */
function n3Begin(){n3Drop();N3.g=G;N3.ready=false;n3Els();N3.cam=n3SetCam();N3.look=n3Look();
 const fld=N3M.fld();let v;try{v=N3.look==='spr'?window.PPNEW.spriteView(N3.cv,N3.ov,{teams:n3Teams(),uniforms:{off:uniOf('me'),def:uniOf('opp')},field:fld,flip:n3VFlip(),cam:N3.cam,opts:pkoOpts()||undefined,...SLO.opts()}):window.PPNEW.view(N3.cv,N3.ov,{teams:n3Teams(),uniforms:{off:uniOf('me'),def:uniOf('opp')},field:fld,quality:n3Qual(),shadows:n3Qual()==='HIGH',flip:n3VFlip(),cam:N3.cam,opts:pkoOpts()||undefined,...SLO.opts()})}catch(e){n3Broken(e);return}N3.v=v;
 if(!N3.inp)try{N3.inp=window.PPNEW.input()}catch(e){N3.inp=null}
 N3.T=null;try{if(window.PPNEW.touch)N3.T=window.PPNEW.touch({view:v,canvas:N3.ov})}catch(e){N3.T=null}   /* v5.56 (#384): the pack's touch controls (pack 13+) */
 n3LdShow('The players are coming out.',0);const g=G;
 v.prepare(p=>{if(N3.g===g)n3LdShow('The players are coming out.',p)}).then(()=>{if(N3.g!==g||N3.v!==v)return;N3.ready=true;CSTY.learn(v);N3M.mid(v);n3LdHide();n3Card()},e=>{if(N3.g===g)n3Broken(e)})}
/* no 3D after all (no WebGL, an error): this game goes on as CLASSIC, said in one line */
function n3Broken(e){N3.after=null;N3.err=String(e&&e.message||e);N3.fails++;try{if(G&&G.eng==='new')G.eng=null}catch(x){quiet('n3:n3Broken',x)}n3Drop();n3LdShow(`The ${N3.label} field could not start. This game goes on as ${N3.old}.`,0,true)}
function n3Drop(){N3.kp=N3.kbn=null;N3.B=null;N3.dr=null;if(N3.sw){clearInterval(N3.sw);N3.sw=0}const v=N3.v;N3.v=null;N3.ready=false;N3.st=null;N3.evs=[];N3.g=null;N3.keys.clear();N3.q=[];n3Ps.clear();N3.aim=null;N3.T=null;N3.tp=null;N3.padP=null;
 if(v)try{v.dispose()}catch(e){quiet('n3:n3Drop',e)}for(const id of['n3gl','n3ov','n3pad','n3stk','n3pre','n3kh']){const e=$(id);if(e)e.remove()}N3.cv=N3.ov=null;n3Vis(false)}   /* v5.85: and the page lets go of the 3D field: a PIXEL game right after could show a black field */
function n3Vis(on){try{const ap=document.getElementById('app');if(ap&&ap.classList.contains('n3on')!==!!on)ap.classList.toggle('n3on',!!on);if(ap&&!on)ap.classList.remove('n3ps','n3lf');if(ap&&on){ap.classList.toggle('n3bh',n3Bh(N3.cam));ap.classList.toggle('n3lf',N3.cam==='classic'&&n3VFlip())}}catch(e){quiet('n3:n3Vis',e)}for(const id of['n3gl','n3ov']){const e=$(id);if(e&&e.hidden===on)e.hidden=!on}if(!on){const e=$('n3kh');if(e&&!e.hidden)e.hidden=true}}
/* v5.54 (#383): CAMERA and QUALITY are registry settings (set.js n3cam / n3qual): the in-game MENU and SETTINGS are the same settings */
const N3_CAMS=['behind','qb','side','classic'],N3_CAMN={behind:'BEHIND',qb:'QB',side:'SIDE',classic:'PIXEL VIEW'},n3Cams=()=>N3_CAMS.filter(c=>c!=='qb'||CSTY.qb()),n3Bh=c=>c==='behind'||c==='qb';   /* v6.61 (#818): QB, on a pack whose view has it (pack 75+; cst.js) */   /* v5.62 (#420): CLASSIC = CLASSIC's own field from above (the pack's view.camera('classic'), L3D 1.42+) */
const n3SetCam=()=>{try{const v=setGet('n3cam');return v==='qb'&&!CSTY.qb()?'behind':N3_CAMS.includes(v)?v:'classic'}catch(e){return'classic'}}   /* v5.83 (#521, owner: "Rather have pixel view for now") */;
const n3Qual=()=>{let v='';try{v=setGet('n3qual')}catch(e){quiet('n3:n3Qual',e)}return v==='LOW'||v==='HIGH'?v:(n3Touch()?'LOW':'HIGH')};
/* v6.26 (#660): SIDE and PIXEL VIEW go the way DRIVE TO THE says (true = left); BEHIND has no left or right */
const n3VFlip=()=>!n3Bh(N3.cam)&&driveL();
function n3Cam(to){{const L=n3Cams();n3CamTo(L.includes(to)?to:L[(L.indexOf(N3.cam)+1)%L.length])}   /* a tap in MENU steps BEHIND > SIDE > CLASSIC */try{setSet('n3cam',N3.cam)}catch(e){quiet('n3:n3Cam',e)}n3Vis(!!(N3.cv&&!N3.cv.hidden))}
/* the camera now, nothing saved */
function n3CamTo(c){N3.cam=c;try{if(N3.v)N3.v.camera(N3.cam)}catch(e){quiet('n3:n3Cam',e)}CSTY.tell();try{if(N3.v&&typeof N3.v.flip==='function')N3.v.flip(n3VFlip())}catch(e){quiet('n3:n3Cam',e)}n3Vis(!!(N3.cv&&!N3.cv.hidden))}
/* the first NEW game: one card with the controls */
function n3Card(){try{if(localStorage.getItem(N3.cardKey))return;localStorage.setItem(N3.cardKey,'1')}catch(e){return}let e=$('n3card');if(e)e.remove();e=document.createElement('div');e.id='n3card';e.setAttribute('role','dialog');e.setAttribute('aria-label',N3.label+' controls');
 e.innerHTML=`<div class="n3lb"><h3>${N3.label}: THE CONTROLS</h3>${(n3Touch()?[txh(THR.words('snap')),txh(n3Pass()==='PULL'?'st.c2pull':THR.words('btn')),txh('st.c3')]:[txh('st.k1'),txh('st.k2'),txh('st.k3')]).map(t=>`<p>${t}</p>`).join('')}<p class="sm">The rest is in MENU, HOW TO PLAY.</p><div class="row"><button class="btn" data-n3c="ok">GOT IT</button></div></div>`;   /* v5.68 (#413): v5.88 (#555 8): three short lines; the rest is HOW TO PLAY's (hp.js hpNew) */
 e.addEventListener('click',x=>{if(x.target.closest&&x.target.closest('[data-n3c]'))e.remove()});document.body.appendChild(e)}
/* the finished play stays on screen until the next one is lined up; a kick, their drive or a CLASSIC snap clears it */
const N3_KICK=new Set(['patchoice','kickoff','kick','kickaim','pbp','dcall','half','over','park']);
function n3Ev(ev){try{if(!PEN.p)return;if(PEN.p.state!==N3.st){N3.st=PEN.p.state;N3.evs=[]}for(const e of ev){N3.evs.push(e);if(e.type==='SHIFT')sndShift()}}catch(e){quiet('n3:n3Ev',e)}}
function n3Size(){const sz=N3.cv.clientWidth+'x'+N3.cv.clientHeight;if(sz!==N3.sz){N3.sz=sz;try{N3.v.resize()}catch(e){quiet('n3:n3Size',e)}}const o=N3.ov,w=Math.round(o.clientWidth),h=Math.round(o.clientHeight);if(w>0&&h>0&&(o.width!==w||o.height!==h)){o.width=w;o.height=h}}   /* v5.49 (#364): the tag layer is drawn in its box's own px (it stayed 300x150 and was stretched: the 'huge' tags) */
/* v5.93 (#597, owner: 'goes straight from coin toss to a pixel view field, and then goes to stadium view ... just go straight to stadium'): with no play to draw (the start banners, a choice, their drive,
   the half) a STADIUM game shows STADIUM's own empty field; before the view is ready, a plain dark one. PIXEL's field only for what PIXEL plays: a fake, a PIXEL kick, a call the pack hasn't got.
   #c lies under it, unseen (opacity 0), and keeps its taps: a tap on a choice or a recap works as before */
const N3_IDLE=new Set(['banner','kickoff','patchoice','pbp','dcall','half','over','presnap','toask']);
function n3Idle(md){try{if(PEN.cl&&md==='live')N3.clb=1;else if(md!=='banner')N3.clb=0;
 if(!penOn()||N3.err||!N3_IDLE.has(md)||G.fake||N3.clb||md==='presnap'&&(PEN.rdy||G.kick)||md==='banner'&&G.kick)return n3IdleOff();
 const a=$('app');if(!a.classList.contains('n3id'))a.classList.add('n3id');const v=N3.v,rdy=!!(v&&N3.ready);a.classList.toggle('n3dk',!rdy);n3Vis(rdy);
 if(rdy){n3Size();const l=G.los,los=10+(l>=1&&l<=99?l:35);const st=p=>({phase:'pre',t:0,los,players:p,targets:[],ball:N3.look==='spr'?null:{x:los,y:26.65,height:-9,state:'held',carrier:null},qb:null});if(!N3.id0||N3.id0.los!==los||N3.idv!==v){N3.id0=st([]);N3.id1=st([{id:'QB',side:'off',pos:'QB',x:los-5,y:26.65,vx:0,vy:0,face:0}]);N3.idv=v;N3.idn=0}
  if((md==='half'||md==='over')&&N3.idh&&N3.idh.los===los){N3.dr=null;v.show(N3.idh,[],{});v.draw();n3Bits();return true}   /* v6.62 (#841): the camera on its way to the stadium's board (sbd.js) */
  N3.dr=null;if(N3.idn++<60)try{v.show(N3.id1,[],{});v.draw()}catch(e){quiet('n3:n3IdleCam',e)}   /* the view's camera follows the QB: for a moment it is aimed with one, and the field drawn over it without him */
  v.show(N3.id0,[],{});v.draw()}
 n3Bits();return true}catch(e){quiet('n3:n3Idle',e);return n3IdleOff()}}
function n3IdleOff(){const a=$('app');if(a.classList.contains('n3id'))a.classList.remove('n3id','n3dk');return false}
/* called from render0 each frame: true when the 3D field was drawn (the 2D field is skipped) */
function n3Frame(){try{
 if(!n3Game()||!GMD){if(N3.v||N3.g)n3Drop();return n3IdleOff()}
 if(N3.g!==G){if(!n3PackOk()){if(!N3.busy&&!N3.err)n3Load(c=>{if(c)try{G.eng=null}catch(e){quiet('n3:n3Frame',e)}});return n3Idle(G.mode)}n3Begin();return n3Idle(G.mode)}   /* a NEW game resumed before the pack loaded: load it (its snaps are CLASSIC until then) */
 if(!N3.v||!N3.ready||!penOn()){if(n3Idle(G.mode))return true;n3Vis(false);return false}
 if(N3.look!==n3Look()&&G.mode==='presnap'&&!GPZ.on){   /* v5.64: LOOK changed in MENU > SETTINGS: from this line-up on (its files load first; if they can't, the LOOK goes back) */
  if(n3PackOk()){n3Begin();return n3Idle(G.mode)}if(!N3.busy){const was=N3.look;N3.err='';n3Load(()=>{});const t=setInterval(()=>{if(N3.busy)return;clearInterval(t);if(!n3PackOk()){try{setSet('n3look',was)}catch(e){quiet('n3:n3Frame',e)}n3LdHide();try{notice(N3.label+': the other LOOK could not load. Still '+(was==='spr'?'SPRITES':'3D')+'.')}catch(e){quiet('n3:n3Frame',e)}}},100)}}
 if(n3RplOn()){n3IdleOff();n3Vis(true);return true}   /* v5.70: REPLAY LAST PLAY draws the field (n3RplFrame, from rpl.js's own frame) */
 const md=G.mode,kf=n3KickShow(md);if(!kf&&(N3_KICK.has(md)||PEN.cl||G.fake||G.kick)){N3.st=null;N3.evs=[];N3.B=null;N3.dr=null;if(n3Idle(md))return true;n3Vis(false);return false}
 if(PEN.p&&PEN.p.state!==N3.st){const old=N3.st;N3.st=PEN.p.state;N3.evs=[];
  if(md==='presnap'&&old&&old.phase==='pre'&&!N3.B&&n3BtwOk()&&!n3BtwSame(old,N3.st))n3BtwShift(old,N3.st)}   /* v5.61: a new call while lined up: the men SHIFT (the engine's motion) */
 const bst=n3BtwState(md);
 const st=bst||N3.st;N3.dr=st;if(!st){if(n3Idle(md))return true;n3Vis(false);return false}n3IdleOff();   /* N3.dr = what is on the screen now */
 n3Vis(true);n3Size();const v=N3.v;
 n3Touch5(st,md);   /* v5.56 (#384): touches go to the pack's PPNEW.touch every frame (before the snap too: its snap drag) */
 N3.kmark=null;if(kf){N3.q=[];if(md==='kickaim')n3KickInput(st)}else if(st.phase==='live'&&PEN.p&&PEN.p.state===st&&md==='live')n3Input(st);else{N3.q=[]}
 v.show(st,N3.evs,n3Marks(st));v.draw();PRMAP.draw(st);n3Bits();return true}catch(e){N3.err=String(e&&e.message||e);try{n3Broken(e)}catch(x){quiet('n3:n3Frame',x)}return false}}
function n3Qb(st){const q=st.qb,id=q&&typeof q==='object'?q.id:q;return st.players.find(p=>p.id===id)||st.players.find(p=>p.pos==='QB'&&p.side==='off')}
/* v5.89 (#561): the play card numbers the men WR1 WR2 WR3 RB TE, the pack's list is WR1 WR2 WR3 TE RB: a number on the field, a key and the quiz all say the card's. n3Num = the number of the
   pack's man i, n3KeyT = the pack's man for key number h (both count from 0; 4 and 5 change places). The X Y B A RB tags stay */
const N3_NUM=['1','2','3','5','4'],n3KeyT=h=>h===3?4:h===4?3:h;
const n3Glyphs=()=>{const h=n3Touch();if(!h&&!OSC.hand())return N3_NUM;const g=h&&N3.tp&&N3.tp.glyphs?N3.tp.glyphs:N3.inp&&N3.inp.glyphs?N3.inp.glyphs():N3_GLY;return g[0]==='1'?N3_GLY:g};   /* the pack keeps its letters once a controller was used; on a computer the last thing he used decides (osc.js) */
/* v6.52 (#788): the down and distance Art paints on the grass before a snap ('3rd & 7'), and which way he drives; not on kicks, two-point tries or in PRACTICE. A view older than L3D 1.91 ignores it */
function n3DD(st){if(st.phase!=='pre'||st===N3.ks||!G||G.mode!=='presnap'||G.poss!=='me'||G.pat||G.trn||!(G.down>0))return null;return{t:(ORD[Math.min(G.down,4)-1]+' & '+togo(G)).toLowerCase().replace('goal','Goal'),left:driveL()}}
/* v6.58 (#811, 7): the last half minute of a close game: the view leans in before the snap */
const n3Clutch=st=>{try{return st.phase==='pre'&&st!==N3.ks&&G.mode==='presnap'&&G.poss==='me'&&!G.trn&&!G.pat&&qLbl(G)==='Q4'&&G.clock>0&&G.clock<=30&&Math.abs(G.me-G.op)<=8}catch(e){return false}};
function n3Marks(st){const m={fdX:G&&G.fd!=null&&!G.pat?G.fd+10:null,showRoutes:st!==N3.ks&&st.phase==='pre'||st.phase==='live'&&!!st.ball&&(st.ball.state==='held'||st.ball.state==='air'),   /* v5.54 (#378): as CLASSIC and the lab: each receiver's route stays while the QB holds the ball, fades in the air (the view fades it), gone after the catch */
 glyphs:n3Glyphs(),cols:FPAL.route,colsField:FPAL.routeField};   /* the card's colours (RETRO's too); a view older than L3D 1.63 ignores them */
 {const d=n3DD(st);if(d)m.dd=d}
 if(!v24On('ar'))m.holeChoices=false;   /* v6.71 (#869): RUN ARROWS off */
 if(n3Clutch(st))m.clutch=true;{const k=RDO.key(st);if(k)m.keep=k}{const h=PBT.hole(st);if(h)m.hole=h}
 if(st.phase!=='live')N3.pm=null;if(N3.pm){m.holding=N3.pm.holding;m.aim=N3.pm.aim}   /* v5.93 (#596): a controller's BULLET / LOB tag and HYBRID's aim spot (pack 52+) */
 const tm=N3.tp&&N3.tp.marks;if(tm&&tm.holding)m.holding=tm.holding;if(tm&&tm.aim)m.aim=tm.aim.label==null?Object.assign({},tm.aim,{label:THR.isBul()?'BULLET':''}):tm.aim;   /* v5.83: a pull's aim has no words; without this the pack's view wrote "undefined" at the landing spot */
 if(tm&&tm.pullFrom&&!QPX.asks())m.pullFrom=tm.pullFrom;if(N3.kmark)m.kick=N3.kmark;
 {const c=OSC.clear();if(c)m.clear=c}   /* v6.22 (#649): the view raises BEHIND's picture above the buttons before the snap */
 if(!QPX.asks())THR.marks(m,st);return m}   /* v5.62 (#419/#420): the pack's PULL ring on the QB before the snap (view L3D 1.44+ draws it) */
/* ---------- the controls in a NEW live play ---------- */
const n3Live=()=>!!(n3Game()&&N3.v&&N3.ready&&G.mode==='live'&&PEN.p&&!PEN.cl&&N3.st&&N3.st.phase==='live');
const N3_DIR={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
function n3Input(st){N3.pm=null;const qbB=st.ball&&st.ball.state==='held',qb=n3Qb(st),run=!!st.run||(!qbB&&st.ball&&st.ball.state==='carried');
 const acts=N3.q;N3.q=[];let pad=false;
 if(N3.inp)try{const o=N3.inp.poll({phase:'live',settings:N3_SET,now:performance.now()/1000,dt:ANIM_DT||1/60,world:Object.assign({los:st.los},PEN.p.sim.info),run,qbBall:qbB,moves:!!st.moves,air:!!(st.ball&&st.ball.state==='air'),viewHold:EYE.ok(),viewLive:EYE.ok(),aimDir:n3Stick});if(EYE.ok())for(const u of o.ui||[]){if(u.t==='VIEWEYES'||(u.t==='RESET'&&!EYE.live()))EYE.tap();else if(u.t==='VIEW'&&EYE.live())n3Cam()}   /* v6.70 (#875): in a play an older pack tells only the press of VIEW (RESET); v6.75: a pack with viewLive has short = the camera, held = the eyes there too */
  pad=!!(N3.inp.mode&&N3.inp.mode()==='pad');if(pad)N3.pm=o.marks||null;
  for(const a of o.actions){if(a.t==='SNAP'||a.t==='HOT')continue;   /* (the snap and the hot routes come before the play: n3PadPre) */
   if(!pad&&(a.t==='QBMOVE'||a.t==='STEER'))continue;acts.push(a)}}catch(e){quiet('n3:n3Input',e)}
 const tp=N3.tp;if(tp){for(const a of tp.actions){if((a.t==='QBMOVE'||a.t==='STEER')&&pad&&!tp.stick&&!N3.keys.size)continue;acts.push(a)}}   /* the pack's touch: throws, jukes, and the stick or the arrow keys as QBMOVE / STEER */
 for(const a of acts){const q=RDO.act(st,a);if(q)INP.pack(q)}}
/* v5.68 (#412): THE CONTROLLER IN NEW IS THE LAB'S, from the line-up on. The pack's input says what a press means (PPNEW.input: SNAP, RUN, CALLSHEET, KICK ...); here each
   meaning is given to the game's own part. CLASSIC's controller code (gp.js) keeps the menus, the sheets and MENU. Polled every frame from gp.js's loop, also under a sheet (the field isn't drawn then), so a press that
   closes a sheet isn't read again as a new one. */
const n3PadMine=()=>{try{return !!(n3Game()&&N3.v&&N3.ready&&N3.inp&&(n3Live()||n3Pre()&&!gpLayer()))}catch(e){return false}};
function n3PadPre(){if(!N3.inp||n3Live())return;let o=null;const now=n3Pre()&&!gpLayer(),pre=now&&N3.padWas;N3.padWas=now;   /* the frame a sheet, MENU or a result closes, its press is still down: not a new one */
 try{o=N3.inp.poll({phase:pre?'pre':'off',pad2:PBT.has()?1:0,viewHold:EYE.ok(),sheet:!pre,settings:N3_SET,now:performance.now()/1000,dt:ANIM_DT||1/60,aimDir:n3Stick})}catch(e){return}
 if(!pre||!o||N3.inp.mode()!=='pad')return;
 for(const a of o.actions)if(a.t==='SNAP')n3TouchSnap();else if(a.t==='HOT')n3Hot(a.i);
 for(const u of o.ui){const t=u.t;if(t==='VIEWEYES'){EYE.tap();continue}if(PBT.ui(u))continue;if(t==='RUN'){if(ckCan())ckDo('run')}else if(t==='CALLSHEET')gpKey('c');else if(t==='KICK')OSC.check()   /* v6.22 (#648): Y opens CHECK when there is nothing to kick */
  else if((t==='CONCEPT'||t==='DEFENSE')&&PRC.ready())PRC.step(t==='CONCEPT'?'play':'def',u.d);   /* v6.21 (#639): in PRACTICE the D-pad picks the play and the defense */
  else if(t==='CONCEPT'){if(ckCan())ckDo('swap')}else if(t==='DEFENSE'){if(ckCan()){G.ckOpen=true;ckDraw()}}else if(t==='VIEW')n3Cam();else if(t==='SCHEME')motGo()}}   /* v6.57 (#814, owner: 'how do you call motion?'): the left bumper = MOTION */
/* a hot route: the lined-up play takes it (the same play is snapped) */
function n3Hot(i){try{if(!n3Pre()||!PEN.p||G.rn)return;const ev=PEN.p.step(0,[{t:'HOT',i}]);if(ev&&ev.length)n3Ev(ev)}catch(e){quiet('n3:n3Hot',e)}}
/* keys in a NEW live play are the pack's, before the game's own handlers (registered here, ahead of qsui.js / p4-loop.js); V turns the camera any time in a NEW game */
addEventListener('keydown',e=>{try{if(!n3Game()||!N3.v)return;if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;const k=e.key.length===1?e.key.toLowerCase():e.key.toLowerCase();
 if(k==='v'&&N3.ready&&EYE.down(e)){e.preventDefault();e.stopImmediatePropagation();return}   /* v6.70 (#875): held = the runner's eyes in PRACTICE */
 if(k==='v'&&!e.repeat&&N3.ready){n3Cam();e.preventDefault();e.stopImmediatePropagation();return}
 if(n3Pre()&&!gpLayer()&&!e.repeat&&!e.ctrlKey&&!e.metaKey){const h='12345'.indexOf(k),b=document.activeElement;if(k===' '&&!(b&&b!==document.body&&/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(b.tagName))){n3TouchSnap();e.preventDefault();e.stopImmediatePropagation();return}if(h>=0&&k.length===1){n3Hot(n3KeyT(h));e.preventDefault();e.stopImmediatePropagation();return}}   /* v5.68 (#412): the lab's keys before the snap: Space snaps, 1-5 change that receiver's route */
 if(!n3Live())return;
 const ti='12345'.indexOf(k)>=0?'12345'.indexOf(k):'!@#$%'.indexOf(e.key);
 if(ti>=0){if(!e.repeat)N3.q.push({t:'THROW',target:n3KeyT(ti),kind:e.shiftKey?'lob':'bullet'})}
 else if(k===' '||k==='j'){if(!e.repeat)N3.q.push({t:N3.st&&N3.st.moves&&N3.st.ball&&N3.st.ball.state==='air'?'GRAB':'JUKE'})}   /* v6.72 (#903): the ball is in the air: dive or leap */
 else if(N3_DIR[k])N3.keys.add(k);
 else if(k==='shift')return;
 else return;
 e.preventDefault();e.stopImmediatePropagation()}catch(x){quiet('n3:on keydown',x)}},true);
addEventListener('keyup',e=>{try{const k=e.key.toLowerCase();if(N3_DIR[k]&&N3.keys.has(k)){N3.keys.delete(k);if(n3Live()){e.preventDefault();e.stopImmediatePropagation()}}}catch(x){quiet('n3:on keyup',x)}},true);
addEventListener('blur',()=>{N3.keys.clear()});
/* v5.56 (#384): TOUCH AND MOUSE ON THE 3D FIELD ARE THE PACK'S (PPNEW.touch, pack 13+): one set of numbers and rules for the lab, the PC and the phone.
   The game only places its buttons and passes each pointer and pad press on; nothing here decides a throw */
/* v5.93 (#585): every finger on the field is its own pointer (pack 51+: multi), so one thumb rolls while the other throws. An older pack keeps one: a new press takes the old one's place, as before */
const n3Ps=new Map(),n3Multi=()=>(N3.pack|0)>=51,n3PsAdd=o=>{if(!n3Multi())n3Ps.clear();n3Ps.set(o.id,o)};
const n3Ctx=()=>{let kx=0,ky=0;for(const k of N3.keys){const d=N3_DIR[k];if(d){kx+=d[0];ky+=d[1]}}return{state:N3.B&&N3.dr?N3.dr:N3.st,keys:{x:kx,y:ky},pre:n3Pre()||n3KickMine()&&N3.st.phase==='pre',live:n3Live()||n3KickMine()&&N3.st.phase==='live',pass:n3PassSet(),camera:n3Bh(N3.cam)?'behind':N3.cam,multi:n3Multi(),sens:pullSens(),pullAt:PAM.at()==='REC'?'RECEIVER':'SPOT',t:performance.now(),...THR.ctx()}};
const n3PEv=e=>({id:e.pointerId,x:e.clientX+((n3Ps.get(e.pointerId)||0).dx||0),y:e.clientY+((n3Ps.get(e.pointerId)||0).dy||0),t:performance.now(),mouse:e.pointerType==='mouse'});
/* v6.80 (#938, 11) the mouse on the QB (#926). Before the snap a click on him snaps, as a finger's touch does; a click beside him says so (nothing but Space did: a mouse alone stood still). Where the ring says DRAG BACK, the press goes on into that pull, before and after the snap. true = it counts as a finger, null = done here. In the QB camera, where he isn't seen, the lower part of the field is him */
function n3MouseQB(e){try{const pre=n3Pre();if(!pre&&!n3Live()||pre&&gpLayer())return false;const st=N3.dr&&pre?N3.dr:N3.st,r=N3.ov.getBoundingClientRect(),v=n3PassSet(),pull=v==='PULL'||v!=='BUTTONS'&&N3.cam!=='behind'&&N3.cam!=='qb',qb=st&&st.players.find(p=>p.side==='off'&&p.pos==='QB');let on=N3.cam==='qb'&&pre&&e.clientY>r.top+r.height*.6;
 if(!on&&qb)for(const z of[.2,1.2,2]){const s=N3.v.project(qb.x,qb.y,z);if(s&&!s.hide&&Math.hypot(r.left+s.x*r.width/N3.ov.width-e.clientX,r.top+s.y*r.height/N3.ov.height-e.clientY)<48)on=true}
 if(!pre)return on&&pull&&!!(st.ball&&st.ball.state==='held');if(on){n3TouchSnap();return true}if(!n3Touch()&&!G.ckOpen)moment('TOAST',N3.cam==='qb'?'SPACE OR A CLICK DOWN HERE SNAPS':'SPACE OR A CLICK ON THE QB SNAPS',{secs:2});return null}catch(x){quiet('n3:mouse',x);return false}}
function n3Down(e){const T=N3.T;if(!n3Multi())n3Ps.clear();else n3Ps.delete(e.pointerId);if(!T||(e.pointerType==='mouse'&&e.button!==0))return;const ev=n3PEv(e);if(ev.mouse){const m=n3MouseQB(e);if(m===null)return;if(m)ev.mouse=false}let took=false;try{took=T.down(ev,n3Ctx())}catch(x){quiet('n3:n3Down',x)}if(!took)return;e.preventDefault();e.stopPropagation();n3PsAdd({id:e.pointerId});try{N3.cv.setPointerCapture(e.pointerId)}catch(x){/*fine: pointer gone*/}}
addEventListener('pointermove',e=>{if(!n3Ps.has(e.pointerId)||!N3.T)return;e.stopPropagation();try{N3.T.move(n3PEv(e),n3Ctx())}catch(x){quiet('n3:on pointermove',x)}},true);
addEventListener('pointerup',e=>{if(!n3Ps.has(e.pointerId)||!N3.T)return;e.stopPropagation();const v=n3PEv(e);n3Ps.delete(e.pointerId);try{N3.T.up(v,n3Ctx())}catch(x){quiet('n3:on pointerup',x)}},true);
addEventListener('pointercancel',e=>{if(n3Ps.has(e.pointerId)){n3Ps.delete(e.pointerId);try{if(N3.T)n3Multi()?N3.T.cancel(e.pointerId):N3.T.cancel()}catch(x){quiet('n3:on pointercancel',x)}}},true);
/* each frame: the pack's answer (its actions go into n3Input; a snap request snaps the called play; aim and holding marks go to the view) */
function n3Touch5(st,md){const T=N3.T;if(!T){N3.tp=null;N3.aim=null;return}let o=null;try{o=T.poll(n3Ctx())}catch(e){o=null}N3.tp=o;N3.aim=o&&o.marks&&o.marks.aim?o.marks.aim.to:null;if(o&&o.snap&&n3Pre())n3TouchSnap();SWQ.feed()}
/* v5.60 (#396, owner: 'the results could stay up until the click'): in NEW the result of a play that continues the drive STAYS UP until the player taps
   (the field or the box; Space / Enter on a keyboard). No timer moves it on; the game clock is charged per play (penew), so waiting runs no clock.
   The tap goes straight to the next play: the men already set = ready to snap at once; still walking in = hurry() (on their spots in about 0.3 s).
   TDs, tries, kicks, turnovers and quarter ends keep their own timed banners. Tests that play many snaps by script set window.__N3HOLDOFF (pbpoff.js). */
{const s0=showBanner;showBanner=function(t,sub,secs,fn){const r=s0.apply(this,arguments);try{if(t==='INCOMPLETE'&&n3Game()&&N3.v&&N3.ready&&G.bn&&n3SaidInc())G.bn.wf=1;if(fn===continueDrive&&!window.__N3HOLDOFF&&n3Game()&&N3.v&&N3.ready&&G&&G.bn&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)){if(n3Quick())N3.qk=1;else{G.bn.n3h=1;G.bn.left=1e9}}n3BtwStart()}catch(e){quiet('n3:showBanner',e)}return r}}
/* v5.78 (#462, owner: 'between plays can be essentially instant, like it can be in pixel'): SETTINGS > PLAY > BETWEEN PLAYS. QUICK (the default): the result goes by itself on PIXEL's own timer, a tap sends it off
   sooner, and the men are cut to their spots, so SNAP works at once. WATCH: as v5.60, the result waits for a tap and the men walk back. */
const n3Quick=()=>{try{return setGet('n3btw')!=='WATCH'}catch(e){return true}};
function n3BtwRow(){return n3Row('n3bw','GRIDIRON: BETWEEN PLAYS',styBtns('data-n3bw',n3Quick()?'QUICK':'WATCH',[['QUICK','QUICK'],['WATCH','WATCH']]),'QUICK: the next play comes up by itself, as fast as in PIXEL, or as soon as you tap. WATCH: the result stays until you tap, and the players walk back.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-n3bw]');if(!b)return;setSet('n3btw',b.dataset.n3bw);try{styRedraw()}catch(x){quiet('n3:on click',x)}try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){quiet('n3:on click',x)}}catch(x){quiet('n3:on click',x)}});
/* v5.61 (#396 + #402): BETWEEN PLAYS IS THE ENGINE'S. At the whistle of a play the drive goes on from, penNextSetup() (Gameplay, penew.js) gives the next snap's setup
   for the SUGGESTED play and PPNEW.between(dead state, setup) moves the men: glide, pile, get-ups, the walk to the line-up (pack 18+). The view only draws B.state.
   In the pre-snap, a different call (PLAY CALL, CHECK, motion, flip) is a SHIFT: PPNEW.between(set state, penSetupFor(), {shift:true}). A tap (or SNAP) = B.hurry(): a cut.
   No walk after a score, a kick, a turnover or a half (penNextSetup is null). The game keeps no motion code or numbers of its own (#385). */
const n3BtwOk=()=>{try{return !!(N3.v&&N3.ready&&typeof PPNEW!=='undefined'&&PPNEW&&typeof PPNEW.between==='function')}catch(e){return false}};
function n3BtwStart(){N3.B=null;try{if(N3.kp||!n3BtwOk()||!N3.st||typeof penNextSetup!=='function')return;const su=penNextSetup();if(!su)return;const b=PPNEW.between(N3.st,su);N3.B=b?{b,su,to:null,shift:false}:null}catch(e){N3.B=null;N3.berr=String(e&&e.message||e)}}
/* is everyone already on the new call's spots (paired by id)? then there is nothing to walk: the view just goes on with the called play */
function n3BtwSame(a,b){try{const m={};for(const p of a.players)m[p.id]=p;for(const q of b.players){const p=m[q.id];if(!p||Math.hypot(p.x-q.x,p.y-q.y)>.5)return false}return true}catch(e){return false}}
function n3BtwShift(from,to){try{if(!n3BtwOk()||typeof penSetupFor!=='function')return false;const su=penSetupFor();if(!su)return false;const b=PPNEW.between(from,su,{shift:true});if(!b)return false;if(!motBusy())b.hurry();N3.B={b,su,to,shift:true};N3.nsh=(N3.nsh|0)+1;return true}catch(e){N3.B=null;N3.berr=String(e&&e.message||e);return false}}
/* v5.65 (#418): busy = the engine still has the men (walking, or set but the called play not handed over yet): a snap waits for that */
const n3Walk=()=>{try{return !!N3.B||!!(N3.v&&N3.v.walking())}catch(e){return false}};
/* a tap / SNAP: a cut. In the pre-snap it goes all the way to the CALLED play: if the men were heading for the suggested one, one shift more, cut too */
function n3Hurry(){const B=N3.B;if(B)try{B.b.hurry();const to=G&&G.mode==='presnap'&&PEN.p?PEN.p.state:null;
  if(to&&B.to!==to&&!n3BtwSame(B.b.state,to)){if(n3BtwShift(B.b.state,to))N3.B.b.hurry();else N3.B=null}}catch(e){N3.B=null}
 try{if(N3.v&&N3.v.walking())N3.v.hurry()}catch(e){quiet('n3:n3Hurry',e)}}
/* each frame: which state the view draws between plays. null = the play's own state (the engine has handed over) */
function n3BtwState(md){const B=N3.B;if(!B)return null;
 if(md!=='banner'&&md!=='presnap'){N3.B=null;return null}
 if(B.b.set()&&B.seen&&md==='presnap'){const to=PEN.p&&PEN.p.state;   /* set, and drawn there at least once (so a cut is seen as a cut) */
  if(!to){if(PEN.rdy){N3.B=null;return null}}   /* the pack can't play this call: CLASSIC takes the snap, nothing to wait for */
  else if(B.to===to||n3BtwSame(B.b.state,to)){N3.B=null;return null}
  else if(!n3BtwShift(B.b.state,to)){N3.B=null;return null}}
 const C=N3.B;try{C.b.step(ANIM_DT||1/60)}catch(e){N3.B=null;N3.berr=String(e&&e.message||e);return null}
 if(C.b.set())C.seen=1;
 const S=C.b.state;if(!S.targets)S.targets=[];return S}   /* v6.81: the walk has no targets; the view draws it as it is when the last thing it drew was a film stopped in mid-play (the WHY? page, a replay), and broke on that */
const n3Held=()=>{try{return!!(G&&!FUNG.rp&&n3Game()&&N3.dr&&N3.cv&&!N3.cv.hidden&&G.mode==='banner'&&G.bn&&!G.bn.tdc&&!(G.bn.pre>0))}catch(e){return false}};
function n3Next(){try{if(!n3Held())return false;G.bn.left=0;N3.nxh=performance.now()+800;return true}catch(e){return false}}
addEventListener('pointerdown',e=>{try{if(!n3Held())return;const t=e.target;if(!t||!t.closest||!t.closest('#n3gl,#n3ov,#n3bn,#cv,#cfg,#ctp'))return;e.preventDefault();e.stopPropagation();SWQ.hold(e);n3Next()}catch(x){quiet('n3:on pointerdown',x)}},true);
addEventListener('keydown',e=>{try{if(!n3Held()||e.repeat||!(e.key===' '||e.key==='Enter'))return;const a=document.activeElement;if(a&&a!==document.body&&/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(a.tagName))return;e.preventDefault();e.stopImmediatePropagation();n3Next()}catch(x){quiet('n3:on keydown',x)}},true);
/* the next play after that tap: men still walking in are hurried to their spots */
/* v6.27 (#668): PRACTICE's new spot, play or defense: nobody walks there, everybody is there, and so is the camera (camera() makes it forget the old spot; trn.js trnAgain) */
function n3CutTo(){if(!N3.cut)return;try{if(performance.now()>N3.cut||!G||G.mode!=='presnap'){if(performance.now()>N3.cut)N3.cut=0;return}if(!PEN.p&&!PEN.rdy)return;if(n3Walk())n3Hurry();else if(!N3.B&&++N3.cutn>4)N3.cut=0;if(N3.cutn===1){N3.v.camera(N3.cam==='side'?'classic':'side');N3.v.camera(N3.cam)}}catch(e){N3.cut=0}}
function n3NextHurry(){n3CutTo();try{if(N3.qk&&G&&G.mode!=='banner'){N3.qk=0;if(G.mode==='presnap')N3.nxh=performance.now()+800}if(!N3.nxh)return;if(performance.now()>N3.nxh){N3.nxh=0;return}if(G&&G.mode==='presnap'){if(!PEN.p&&!PEN.rdy)return;if(n3Walk())n3Hurry();N3.nxh=0}}catch(e){N3.nxh=0}}
/* v6.43 (#742, owner: 'player need to instanly line up when presnap button clicked. not drifting back'): any press at the line-up, and every new call (n3BtwShift), puts the men on their spots at once; only a man in motion walks */
const n3LineUp=()=>{try{if(n3Pre()&&n3Walk()&&!motBusy())n3Hurry()}catch(e){quiet('n3:n3LineUp',e)}};
for(const k of['pointerdown','keydown'])addEventListener(k,n3LineUp,true);
/* a snap press while the men walk in: straight to their spots first (the lab's rule) */
{const s0=snap;snap=function(t){try{if(n3Game()&&N3.v&&N3.ready&&G.mode==='presnap'&&n3Walk()){n3SnapWhenSet(()=>s0.call(this,t));return}}catch(e){quiet('n3:snap',e)}return s0.apply(this,arguments)}}
/* v5.65 (#418): cut to the line-up, then snap as soon as the engine has handed over (a frame or two); every poll cuts again, so a shift that starts meanwhile can't hold the snap */
function n3SnapWhenSet(go){if(N3.sw)return;const g=G;n3Hurry();let n=0;N3.sw=setInterval(()=>{const off=()=>{clearInterval(N3.sw);N3.sw=0};if(G!==g||!N3.v||G.mode!=='presnap'){off();return}if(n3Walk()&&n++<50){n3Hurry();return}off();N3.B=null;go()},30)}

/* ---------- TOUCH (v5.49 #364; since v5.56 #384 the rules and numbers are the pack's PPNEW.touch / PPNEW.touchTune, see claude/pixel-pigskin-pc-updates-v1.72.md).
   The game keeps: the buttons on the screen (osc.js) and SETTINGS > NEW. ---------- */
const N3_GLY=['X','Y','B','A','RB'];   /* the pad's labels (where the buttons sit is the game's; what a press does is the pack's) */
const n3PassSet=()=>{try{return setGet('n3pass')||'AUTO'}catch(e){return'AUTO'}};
/* v6.09 (#630 1): the camera he plays with: the game's own while a GRIDIRON game is on, else the one the next game starts with (N3.cam is 'behind' until a pack loads, and HOW TO PLAY taught BUTTONS for it) */
const n3CamNow=()=>N3.v&&n3Game()?N3.cam:n3SetCam();
const n3Pass=()=>{const v=n3PassSet(),c=v==='AUTO'?n3CamNow():'';return v==='AUTO'?(c==='side'||c==='classic'?'PULL':'BUTTONS'):v};   /* v5.62 (#420): the pack's BY CAMERA rule (pack 22+): SIDE and CLASSIC pull, BEHIND buttons */
/* v5.89 (#565): a two-point try (G.pat) is a line-up like any other: it was left out here, so a try had no SNAP and no swipe */
const n3Pre=()=>!!(n3Game()&&N3.v&&N3.ready&&G&&G.mode==='presnap'&&G.poss==='me'&&N3.cv&&!N3.cv.hidden&&!n3RplOn()&&!(typeof PC!=='undefined'&&PC.on));
/* the snap from a touch: the men walk in first (the lab's rule), then the called play */
function n3TouchSnap(){try{const go=()=>{if(G&&G.mode==='presnap')snap(G.rn?'run':'pass')};
 go()}catch(e){quiet('n3:n3TouchSnap',e)}}   /* snap() itself waits for the men (n3SnapWhenSet) */
/* the BUTTONS pad, SNAP and the stick: osc.js */
/* SETTINGS > NEW rows (the same settings as the in-game MENU's) */
/* v5.56 (#381): POCKET (EASY / NORMAL / NFL; NORMAL = by level) for the pack's setup.moment.pocket (pack 12+); penew.js (Gameplay's) reads n3Pocket() */
const n3Pocket=()=>{try{const v=setGet('n3pocket');return v==='EASY'||v==='NFL'?v:'NORMAL'}catch(e){return'NORMAL'}};
function n3PocketRow(){const v=n3Pocket();return stRow('n3tw','TIME TO THROW',[['EASY','EASY'],['NORMAL','NORMAL'],['NFL','PRO']].map(x=>`<button class="btn xs ${x[0]===v?'sel':'alt'}" data-n3pk="${x[0]}" aria-pressed="${x[0]===v}">${x[1]}</button>`).join(''),'How long your line holds before the rush gets home. NORMAL follows the level (longer at the easy levels). EASY: long at every level. PRO: only as long as the pros get.')}
document.addEventListener('click',e=>{try{const t=e.target.closest&&e.target.closest('[data-n3pk]');if(!t)return;setSet('n3pocket',t.dataset.n3pk);document.querySelectorAll('[data-n3pk]').forEach(x=>{const on=x.dataset.n3pk===t.dataset.n3pk;x.classList.toggle('sel',on);x.classList.toggle('alt',!on);x.setAttribute('aria-pressed',on?'true':'false')})}catch(x){quiet('n3:on click',x)}});
function n3CamRow(all){const v=n3CamNow();return n3Row('n3cw',all?'GRIDIRON: CAMERA':'CAMERA',n3Cams().map(k=>[k,N3_CAMN[k]]).map(x=>`<button class="btn xs ${x[0]===v?'sel':'alt'}" data-n3cs="${x[0]}" aria-pressed="${x[0]===v}">${x[1]}</button>`).join(''),'BEHIND: from behind the QB. SIDE: from the sideline, like TV. PIXEL VIEW: from above, like a PIXEL game. Also in the game\'s MENU.')}
function n3QualRow(){const v=n3Qual();return n3Row('n3lw','GRIDIRON: QUALITY',[['LOW','LOW'],['HIGH','HIGH']].map(x=>`<button class="btn xs ${x[0]===v?'sel':'alt'}" data-n3ql="${x[0]}" aria-pressed="${x[0]===v}">${x[1]}</button>`).join(''),'The 3D look\'s detail. LOW is smoother on a phone; HIGH adds shadows. It starts with the next GRIDIRON game.')}
document.addEventListener('click',e=>{try{const t=e.target.closest&&e.target.closest('[data-n3cs],[data-n3ql]');if(!t)return;
 if(t.dataset.n3cs)n3Cam(t.dataset.n3cs);else if(t.dataset.n3ql){try{setSet('n3qual',t.dataset.n3ql)}catch(x){quiet('n3:on click',x)}}
 try{styRedraw()}catch(x){quiet('n3:on click',x)}try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){quiet('n3:on click',x)}}catch(x){quiet('n3:on click',x)}});
function n3Bits(){try{OSC.draw();SBD.tick();
 n3KickBits();
 {const st=N3.st,ps=n3Live()&&!st.run&&!!st.ball&&st.ball.state!=='carried',a=$('app');if(a.classList.contains('n3ps')!==ps)a.classList.toggle('n3ps',ps)}SLO.tick();
 bnBox();n3NextHurry()}catch(e){quiet('n3:n3Bits',e)}}
{const a0=ctlApply;ctlApply=function(){try{const card=!!(document.getElementById('n3card')||document.querySelector('#n3ld:not([hidden])'));ctlWant('n3bn',!card);ctlWant('n3ln',!card)}catch(e){quiet('n3:ctlApply',e)}return a0.apply(this,arguments)}}
/* v5.52 (#370): QB TYPE, NEW only, saved with the team (S.qbt): POCKET (as before) / HYBRID / SCRAMBLER / DUAL. Pack 11+ reads it (teams.me.qbType, penew.js); CLASSIC ignores it */
const N3_QBT=['POCKET','HYBRID','SCRAMBLER','DUAL'],N3_QBN={HYBRID:'BALANCED',DUAL:'RUNNER'};   /* v5.99: the words changed, the saved values stay */
const n3QbType=()=>{try{const v=S&&S.qbt||lsGet('pixelPigskin.qbt');return N3_QBT.includes(v)?v:'POCKET'}catch(e){return'POCKET'}};
function n3QbRow(){const v=n3QbType(),old=(N3.pack|0)<11;
 return stRow('n3qw','YOUR QB',N3_QBT.map(x=>`<button class="btn xs ${x===v?'sel':'alt'}" data-n3q="${x}" aria-pressed="${x===v}">${N3_QBN[x]||x}</button>`).join(''),'GRIDIRON only. From POCKET (throws best, slow) to RUNNER (runs best, throws worst).'+(old?' Needs play pack 11 or later.':''))}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-n3q]');if(!b)return;lsSet('pixelPigskin.qbt',b.dataset.n3q);if(S){S.qbt=b.dataset.n3q;try{save()}catch(x){quiet('n3:on click',x)}}
 document.querySelectorAll('[data-n3q]').forEach(x=>{const on=x.dataset.n3q===b.dataset.n3q;x.classList.toggle('sel',on);x.classList.toggle('alt',!on);x.setAttribute('aria-pressed',on?'true':'false')})}catch(x){quiet('n3:on click',x)}});
/* ---------- REPLAY LAST PLAY AND HIGHLIGHTS IN A STADIUM GAME (v5.70 #413, v5.78 #442): the same chip, viewer, SLOW, AGAIN and SAVE OR SEND as PIXEL (rpl.js, hl.js). A play is the pack's own film (PEN.film: its set-up
   and every input); the pack's view plays it (v.playFilm, pack 28+) and the viewer's clock says where (R.seek). Read-only: the lined-up play, the clock and the game are not touched. It starts just before the snap.
   A film the pack can't replay closes the viewer and says why. CAMERA turns the camera for the replay only. PLAY FILE sends the film itself to the PC engine chat (it was MENU > SEND LAST PLAY, v5.53).
   Kicks keep a film too (REPLAY LAST PLAY after a field goal, a punt or a return). */
const N3R={R:null,v:null,c:null,t0:0,len:0,cam:null,err:''};
const n3FilmOk=()=>{try{return!!(window.PPNEW&&window.PPNEW.reel&&N3.pack>=28)}catch(e){return false}};
const n3RplOk=()=>{try{return!!(HL.last&&HL.last.nw&&HL.last.film&&HL.last.film.txt&&n3FilmOk())}catch(e){return false}};
/* a STADIUM play ended (pe.js pePlayEnd, before the result is counted): keep its film with the caption PIXEL uses, and score it for the HIGHLIGHTS (hl.js hlScore, one rule for both engines). A snap PIXEL plays for STADIUM keeps none */
function n3Clip(cap){return{nw:1,g:G,film:PEN.film,fd:G.fd,los:G.los,q:qLbl(G),down:G.down,me:G.me,op:G.op,clock:G.clock,half:G.half,ot:G.ot,n:++HL.n,cap}}
function n3Last(r){const f=PEN.film;HL.last=null;if(!f||!r||G.pat)return;const l=G.los,k=r.kind,no=k==='incomplete'||k==='int'||k==='pick6',pass=r.type==='pass'&&!r.scr&&!(r.who&&r.who.slot==='QB'),gain=k==='td'?Math.round(100-l):no?0:Math.round((+r.x||l)-l);
 let who='';try{const w=r.who,q=w&&!no?PE_SLOT.indexOf(w.slot):-1;if(q>=0)who=String(glSlotName(q)).toUpperCase()}catch(e){quiet('n3:n3Last',e)}
 HL.last=n3Clip(hlLastCap({q:qLbl(G),down:G.down,fd:G.fd,los:l},k,gain,pass,who));if(hlOk())hlTop(HL.last,hlScore({kind:k,gain,down:G.down,fd:G.fd,los:l,pass,who}))}
{const f0=penFilmKeep;penFilmKeep=function(){const r=f0.apply(this,arguments);let k=null;try{const q=PEN.p&&PEN.p.result&&PEN.p.result();k=q&&(q.kind||null)}catch(e){quiet('n3:penFilmKeep',e)}recFilm(k);return r}}   /* every whistle: the recorder takes the film (rec.js) */
/* v5.85 (#532 5): the COACH'S NOTE reads each play's log entry (cn.js); PIXEL closes it in endPlay, a STADIUM play here */
{const a0=applyPlay;applyPlay=function(r){try{if(r&&G&&G.cnP&&n3Game())cnEnd(r.kind,r.x)}catch(e){quiet('n3:applyPlay',e)}return a0.apply(this,arguments)}}
{const e0=pePlayEnd;pePlayEnd=function(r){try{if(n3Game()&&G.mode==='live')n3Last(r)}catch(e){HL.last=null}return e0.apply(this,arguments)}}
/* a kick or a return ended: its film, "Q2 · 45-yd field goal · GOOD" */
const N3_KN={fg:'field goal',xp:'extra point',punt:'punt',puntret:'punt return',ko:'kickoff',koret:'kickoff return'};
function n3KickLast(){try{const k=PEN.kick;if(!PEN.film||!k||!N3_KN[k.kind])return;HL.last=n3Clip(qLbl(G)+' · '+(k.kind==='fg'?Math.round(+k.dist||0)+'-yd ':'')+N3_KN[k.kind]+' · '+String(k.end||k.why||'').replace(/_/g,' '));
 if(hlOk()&&k.td&&/ret$/.test(k.kind))hlTop(HL.last,{s:18+(+k.retYds||0)/10,what:Math.round(+k.retYds||0)+'-yd '+N3_KN[k.kind].toUpperCase()+' TD'})}catch(e){quiet('n3:n3KickLast',e)}}
{const f=n=>function(){const k0=PEN.kick,r=n.apply(this,arguments);if(PEN.kick!==k0)n3KickLast();return r};penKickEnd=f(penKickEnd);penPuntEnd=f(penPuntEnd);penRetEnd=f(penRetEnd);
 /* a kickoff: only one that was on the field (MANUAL). AUTO settles it unseen, so REPLAY LAST PLAY stays the play before it */
 const o=n=>{const w=f(n);return function(){return(G.ka&&G.ka.pen?w:n).apply(this,arguments)}};penKoEnd=o(penKoEnd);penKoRetEnd=o(penKoRetEnd)}
function n3RplStart(c){if(N3R.cam==null)N3R.cam=N3.cam;if(N3R.R)try{N3R.R.stop()}catch(e){/*fine: sound*/}N3R.R=N3R.v=null;N3R.fv=null;N3R.c=c;N3R.t0=0;N3R.len=.1}
const n3RplLen=()=>N3R.len;
/* v6.58 (#811, 8): the angles the pack's 3D view has for a replay, [{id, label}]; none with the small players or an older pack */
const n3RplViews=()=>{try{const v=N3.v;return n3RplOn()&&N3R.R&&N3R.R.view&&v&&typeof v.filmViews==='function'?v.filmViews()||[]:[]}catch(e){return[]}};
function n3RplView(id){N3R.fv=id==='game'?null:id;try{if(HL.rp&&HL.rp.t>=n3RplLen())rplAgain()}catch(e){quiet('n3:n3RplView',e)}   /* v6.59 (#838, 5): picked after the play is over: it runs again */
 try{N3R.R.view(id)}catch(e){quiet('n3:n3RplView',e)}rplViews()}
const n3RplCamN=()=>N3_CAMN[N3.cam]||'BEHIND';
/* v6.77 (#940, owner: 'seems like camera is asked twice, on both sides'): ONE list: the cameras he plays with, the QB's eyes (a pack that has them, over the camera behind him) and the pack's own angles */
const n3RplEyes=()=>{try{return CSTY.qb()&&!(HL.rp&&HL.rp.L[0].dfo)&&!n3RplViews().some(q=>q.id==='eyes')}catch(e){return false}};   /* the QB camera in its EYES style (the pack keeps v.eyes out of films); view 2.40 and later has them among its own angles */
const n3RplList=()=>{if(!n3RplOn()||!N3R.R)return[];const f=N3R.fv;return n3Cams().map(c=>({id:'c:'+c,label:N3_CAMN[c],on:!f&&!N3R.ey&&N3.cam===c})).filter(q=>q.id!=='c:qb'||N3R.cam==='qb').concat(n3RplEyes()?[{id:'eyes',label:"QB'S EYES",on:!!N3R.ey}]:[],n3RplViews().filter(q=>q.id!=='game').map(q=>({id:'v:'+q.id,label:String(q.label).toUpperCase(),on:f===q.id})))};
function n3RplTo(c){if(N3.cam===c)return;N3.cam=c;try{N3.v.camera(c);CSTY.tell();if(typeof N3.v.flip==='function')N3.v.flip(n3VFlip())}catch(e){quiet('n3:n3RplTo',e)}}
function n3RplEye(y){if(!!N3R.ey===y)return;N3R.ey=y;try{if(!y){CSTY.tell();return}n3RplTo('qb');N3.v.options(Object.assign({},pkoOpts(),{cam_preset:'eyes'}))}catch(e){quiet('n3:n3RplEye',e)}}
function n3RplPick(id){const v=id.startsWith('v:')?id.slice(2):'game';n3RplEye(id==='eyes');if(id.startsWith('c:'))n3RplTo(id.slice(2));else if(id!=='eyes'&&N3.cam==='qb'&&N3R.cam!=='qb')n3RplTo(N3R.cam);n3RplView(v)}
function n3RplEnd(){n3RplEye(false);if(N3R.R)try{N3R.R.stop()}catch(e){/*fine: sound*/}if(N3R.cam&&N3.cam!==N3R.cam){N3.cam=N3R.cam;try{N3.v.camera(N3.cam);CSTY.tell();if(typeof N3.v.flip==='function')N3.v.flip(n3VFlip())}catch(e){quiet('n3:n3RplEnd',e)}}N3R.R=N3R.v=N3R.c=N3R.cam=N3R.fv=null}
const n3RplOn=()=>{try{return!!(HL.rp&&HL.rp.nw&&N3R.c)}catch(e){return false}};
/* the replay at time t (seconds from its start), drawn; false while the field is not ready (the final screen frees it: it is made again) */
function n3RplFrame(t){try{const v=N3.v;if(!N3R.c||!v||!N3.ready||N3.g!==G||!GMD)return false;
 if(!N3R.R||N3R.v!==v){if(typeof v.playFilm!=='function')throw new Error('this play pack has no replays');const f=N3R.c.film.txt,R=v.playFilm(typeof f==='string'?JSON.parse(f):f,{speed:1,camera:N3.cam});if(!R.ok)throw new Error(R.reason||'the film does not play');R.pause();N3R.R=R;N3R.v=v;N3R.t0=Math.max(0,(+R.snapT||0)-.6);N3R.len=Math.max(.1,R.dur-N3R.t0);if(typeof v.flip==='function')v.flip(n3VFlip());t=0;if(N3R.fv&&R.view)R.view(N3R.fv);rplViews()}
 n3Vis(true);n3Size();N3R.R.seek(Math.min(N3R.R.dur,N3R.t0+t));v.draw();return true}catch(e){N3R.err=String(e&&e.message||e);setTimeout(()=>{hlClose();try{notice('No replay: '+N3R.err)}catch(x){quiet('n3:n3RplFrame',x)}},0);return false}}
/* v6.63 (#872, owner, Dec 30: 'no, save to the clipboard first is fine. just need a message to tell me that it did that'): the replay's line at the top says where the play went */
function n3FilmSend(b){const no='The play was not sent.',w=(t,m)=>{const e=document.querySelector('.rplst');if(e)e.textContent=m||t};w('SENDING...');
 penFilmShare().then(r=>w({shared:'SENT',copied:'COPIED',saved:'SAVED'}[r]||'NOT SENT',{shared:'Play sent.',copied:'Play copied. Now paste it into the chat'+(n3Touch()?'.':' (Ctrl+V).'),saved:'Play saved as a file, in Downloads.'}[r]||no),()=>w('NOT SENT',no))}
/* SETTINGS > THROWS (set.js row n3pass) */
/* v5.64 (#417): these rows keep the choices' names as the buttons write them (stRow's sentence case turned 3D into '3d' and the A button into 'a') */
function n3Row(cls,label,btns,note){return`<div class="stw ${cls}">${crow(label,btns)}<div class="sm spdn">${note}</div></div>`}
/* v5.93 (#588): DEFENSE GAMBLES, 1 to 10 (3 = the start): how often their corners play tight or off and shade a side. pe.js sends it (setup.def.gamble, pack 55+); STADIUM only, never in RANKED, the DAILY or online */
const n3GamOk=()=>{try{return THR.has(55)&&!(G&&(rkOf()||G.daily||G.online||OL.on))}catch(e){return false}};
const n3GamRow=()=>{const v=setGet('n3gamble');return stRow('n3gmw','GRIDIRON: DEFENSE GAMBLES',`<span class="spdc"><span class="spde">LESS</span><input class="spdr" type="range" min="1" max="10" step="1" value="${v}" data-n3gam aria-label="Defense gambles, 1 least to 10 most" aria-valuetext="${v} of 10"><span class="spde">MORE</span><span class="spdv" aria-hidden="true">${v}</span></span>`,'How often their corners try something: up close or far off, and to one side. More gives you more to read, and more to beat. RANKED, the DAILY and online games have their own.')};
document.addEventListener('input',e=>{try{const r=e.target&&e.target.closest&&e.target.closest('[data-n3gam]');if(!r)return;setSet('n3gamble',+r.value);r.setAttribute('aria-valuetext',r.value+' of 10');const o=r.parentElement.querySelector('.spdv');if(o)o.textContent=r.value}catch(x){quiet('n3:on input',x)}});
function n3PassRow(){return n3Row('n3pw','THROWS',styBtns('data-n3p',n3PassSet(),[['AUTO','BY CAMERA'],['PULL','PULL'],['BUTTONS','BUTTONS']]),'How you throw in a GRIDIRON game on a touch screen. You always throw the ball yourself. BY CAMERA uses PULL with the SIDE and PIXEL VIEW cameras and BUTTONS behind the QB. PULL: drag away from the target. BUTTONS: tap X, Y, B, A or RB; CONTROLS has the ways to pick bullet or lob.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-n3p]');if(!b)return;setSet('n3pass',b.dataset.n3p);try{styRedraw()}catch(x){quiet('n3:on click',x)}try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){quiet('n3:on click',x)}}catch(x){quiet('n3:on click',x)}});
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{N3R,n3RplOk,RPL,n3Cam,n3TeamsNow:()=>n3Teams(),uniNow:s=>uniOf(s)})}catch(e){quiet('n3:start',e)}})}catch(e){quiet('n3:start',e)}
