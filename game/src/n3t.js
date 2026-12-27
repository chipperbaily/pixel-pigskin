/* ---------- v5.81 (#497, owner: "Continue all 3") TRY CAMERAS ----------
   A switch the pack lists (cam_tryout, SETTINGS > CAMERA). While it is on, each drive of mine uses the next camera style the pack offers for the camera in use
   (v.cameraTryList, today's first), its name stands in the corner for a few seconds, and when the drive ends a small strip asks: thumbs up, thumbs down or SKIP. It never holds up play
   and goes by itself after 6 s. The votes stay on this phone (pixelPigskin.camVotes) and are listed under SETTINGS > CAMERA: best first, USE THIS sets CAMERA STYLE.
   Off, or a RANKED / online game (they send no pack options): the saved CAMERA STYLE. The styles themselves are the pack's. */
const TCK='pixelPigskin.camVotes',TC={g:null,v:null,id:null,cam:null,on:false,ask:null,at:0,lab:0,nx:{}};
const tcOn=()=>{try{const o=n3Game()&&!HL.rp&&N3.cam!=='classic'&&pkoOpts();return!!(o&&o.cam_tryout===true&&N3.v&&N3.ready&&typeof N3.v.cameraTryList==='function'&&typeof N3.v.camTune==='function')}catch(e){return false}};
const tcRead=()=>{try{const o=JSON.parse(lsGet(TCK)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}};
function tcAdd(id,k){try{const o=tcRead(),r=o[id]||(o[id]={u:0,d:0,n:0});r[k]=(r[k]|0)+1;r.t=tcName(id);const P=tcMeta(id);if(P&&P.cam)r.c=P.cam;lsSet(TCK,JSON.stringify(o))}catch(e){quiet('n3t:tcAdd',e)}}
const tcMeta=id=>{try{return N3.v.cameraPresets().find(p=>p.id===id)||null}catch(e){return null}};
const tcName=id=>{const P=tcMeta(id);return String(P&&P.label||id).toUpperCase()};
/* my drive is on: any down of mine that isn't a try or a kick */
const tcDrive=()=>G.poss==='me'&&!G.pat&&/^(presnap|live)$/.test(G.mode);
const tcOver=()=>G.poss==='opp'||G.pat||/^(patchoice|kickaim|kick|pbp|kickoff|dcall|half|over)$/.test(G.mode)||G.mode==='banner'&&/TOUCHDOWN|INTERCEPT|PICK|FUMBLE|TURNOVER|SAFETY/i.test(G.bn&&G.bn.t||'');
function tcSet(id){TC.id=id;TC.v=N3.v;TC.cam=N3.cam;try{N3.v.camTune(id)}catch(e){quiet('n3t:tcSet',e)}}
function tcEl(id,html){let e=$(id);if(!e){e=document.createElement('div');e.id=id;$('app').appendChild(e)}if(e.dataset.k!==html){e.dataset.k=html;e.innerHTML=html}return e}
function tcEnd(){if(!TC.on)return;TC.on=false;TC.id=null;TC.ask=null;ctlWant('n3tc',false);ctlWant('n3tv',false);try{if(N3.v)N3.v.options(pkoOpts()||{})}catch(e){quiet('n3t:tcEnd',e)}}   /* back to the saved style */
function tcTick(){try{const now=performance.now();if(!tcOn()){if(!N3.v||!HL.rp)tcEnd();else{ctlWant('n3tc',false);ctlWant('n3tv',false)}return}
 TC.on=true;if(TC.g!==G){TC.g=G;TC.id=null;TC.ask=null}
 const busy=/^(pbp|dcall|half)$/.test(G.mode)||G.mode==='banner';if(TC.ask&&busy)TC.at=now+6000;   /* v5.85 (#532 6): never on top of THEIR DRIVE: it waits for the next line-up. And no try-out in PIXEL VIEW */
 if(TC.ask&&now>TC.at)TC.ask=null;
 if(!TC.id){if(tcDrive()){const L=N3.v.cameraTryList(N3.cam)||[];if(L.length){const i=(TC.nx[N3.cam]|0)%L.length;TC.nx[N3.cam]=i+1;tcSet(L[i]);TC.name='CAMERA '+String.fromCharCode(65+i)+': '+tcName(L[i]);TC.lab=now+4000;TC.ask=null;tcAdd(L[i],'n')}}}
 else if(tcOver()){TC.ask=TC.id;TC.askN=TC.name;TC.at=now+6000;TC.id=null}
 else if(TC.cam!==N3.cam)TC.id=null;   /* he changed BEHIND / SIDE himself: the next style is one for that camera */
 else if(TC.v!==N3.v)tcSet(TC.id);
 const lb=!!TC.id&&now<TC.lab,q=!!TC.ask&&!busy;if(lb)tcEl('n3tc',hmEsc(TC.name));if(q)tcEl('n3tv',`<span><b>${hmEsc(TC.askN)}</b> Like it?</span><button type="button" class="btn xs alt" data-tcv="u" aria-label="Thumbs up">👍</button><button type="button" class="btn xs alt" data-tcv="d" aria-label="Thumbs down">👎</button><button type="button" class="btn xs alt" data-tcv="s">SKIP</button>`);
 ctlWant('n3tc',lb);ctlWant('n3tv',q)}catch(e){TC.err=String(e&&e.message||e)}}
{const a0=ctlApply;ctlApply=function(){tcTick();return a0.apply(this,arguments)}}
/* a changed setting is sent to the view as a whole (pk.js pkoTell), CAMERA STYLE too: the style being tried goes back on */
{const t0=pkoTell;pkoTell=function(){const r=t0.apply(this,arguments);try{if(TC.id&&tcOn())N3.v.camTune(TC.id)}catch(e){quiet('n3t:pkoTell',e)}return r}}
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#n3tv');if(b){e.stopPropagation()}},true);   /* never a tap on the field */
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-tcv],[data-tcu],[data-tcx]');if(!b)return;
 if(b.dataset.tcv){if(b.dataset.tcv!=='s'&&TC.ask)tcAdd(TC.ask,b.dataset.tcv);TC.ask=null;ctlWant('n3tv',false);return}
 if(b.dataset.tcx){try{localStorage.removeItem(TCK)}catch(x){/*fine: storage*/}}
 else{const id=b.dataset.tcu,r=tcRead()[id];pkoSet('cam_tryout',false);pkoSet('cam_preset',id);if(r&&N3_CAMS.includes(r.c)&&r.c!==n3SetCam()){if(N3.v)n3Cam(r.c);else setSet('n3cam',r.c)}}
 pkoRedraw()}catch(x){quiet('n3t:on click',x)}});
/* SETTINGS > CAMERA: TRY-OUT RESULTS, best first */
function tcRows(){const o=tcRead(),L=Object.keys(o).filter(k=>o[k]&&typeof o[k]==='object').map(k=>Object.assign({k},o[k])).sort((a,b)=>((b.u|0)-(b.d|0))-((a.u|0)-(a.d|0))||(b.u|0)-(a.u|0)||(a.n|0)-(b.n|0));if(!L.length||pkoFair())return'';
 const cur=(()=>{try{return pkoOpts().cam_preset}catch(e){return''}})();
 return`<div class="stw camr"><h4 class="sth pkg">TRY-OUT RESULTS</h4>${L.map(r=>`<div class="caml"><span><b>${hmEsc(String(r.t||r.k))}</b> <small>👍 ${r.u|0} · 👎 ${r.d|0} · ${r.n|0} drive${(r.n|0)===1?'':'s'}</small></span>${r.k===cur?'<small class="camn">In use</small>':`<button type="button" class="btn xs alt" data-tcu="${hmEsc(r.k)}">USE THIS</button>`}</div>`).join('')}<div class="row"><button type="button" class="btn xs alt" data-tcx="1">CLEAR RESULTS</button></div></div>`}
{const r0=pkoRows;pkoRows=function(w){const h=r0.apply(this,arguments);return w==='cam'&&h?h+tcRows():h}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{TC,tcOn,tcRead,tcTick})}catch(e){quiet('n3t:start',e)}})}catch(e){quiet('n3t:start',e)}
