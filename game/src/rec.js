/* ---------- v3.33 GAME RECORDER (owner, Dec 10, 2026). SETTINGS > GAME > RECORD NEXT GAME: OFF / ON. One shot: it turns itself OFF when the recorded game ends. ----------
   Everything stays in memory (REC.rec, plain data); no localStorage, no network. SAVE RECORDING (the final screen, MENU) writes ONE file pigskin-rec-YYYYMMDD-HHMM-v<version>.json
   (navigator.share with the file where the phone allows it, else a download). Closing the app mid-game loses the recording.
   The recorder only READS the game: no random draw, no change to timing or update order. Every hook is a one-line call guarded by REC.arm (nothing runs when it is OFF) and wrapped in try/catch.
   Hooks: snap() end (recSnap), update() end (recTick), throwAt (recThrow), resolveCatch (recCatch), intercept (recInt), juke (recJuke), pointerdown (recTap), drawHand (recHand),
   endPlay (recEnd), updateKick / kickDeep / kickOnside / dfoKick (recKickEnt), endGame / dfoOver (recGameEnd), xpLeave (recLeave).
   Format (fmt 1): see claude/pixel-pigskin-prompt-game-recorder.md. recOrder = G.recs order, each snap's roles = the role of every defender in G.defs order (DL first, then LB, then DB; the counts depend on the scheme). Positions rounded to .1 yards, times to .01 s, one frame every REC_DT play seconds plus one at each event. ---------- */
const REC={arm:false,rec:null,cur:null,g:null,msg:'',fresh:null,tt:0}; /* fresh = the entry of the play that just ended (the one the FLAG button marks) */
const REC_DT=.1,REC_ROLE={recOrder:['WR1','WR2','WR3','RB','TE']};
let REC_CP=null; /* the play the snap called (set in snap(), read by recSnap) */
const recOnline=()=>!!(OL.on||(G&&G.online));
const rc1=v=>Math.round(v*10)/10,rc2=v=>Math.round(v*100)/100;
const recKB=n=>n>=1000*1024?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
function recSet(on){REC.arm=!!on&&!recOnline();recSync()}
function recRow(){if(!devOn())return'';   /* v3.61: an owner tool */
 if(recOnline())return stRow('recw','COLLECT PLAY DATA',`<span class="sm">${sc('NOT ONLINE')}</span>`,'No play data in online games.');
 const on=REC.arm;
 return stRow('recw','COLLECT PLAY DATA',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-rec="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'Collects play data for one game (where every player stands, the throws, your taps) and turns itself off when it ends. SAVE PLAY DATA is on the final screen and in MENU. Close the app mid-game and the play data is lost.')}
function recSync(){try{const on=REC.arm;document.querySelectorAll('.recw [data-rec]').forEach(b=>{const v=(b.dataset.rec==='1')===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rec]');if(b)recSet(b.dataset.rec==='1')}catch(x){}});
const recDot=()=>REC.arm&&!!G&&!recOnline()&&G.mode!=='over';

function recNew(){
 const lv=(()=>{try{return DIFF()}catch(e){return null}})();let sp=null;try{gameSpeed();sp=spdN}catch(e){}
 REC.g=G;
 REC.rec={fmt:1,app:APP_VERSION,when:new Date().toISOString(),mode:G.dfo?'dfo':G.rk?'ranked':G.exh?'quick':'league',level:lv,rating:G.rk&&G.rk.r!=null?G.rk.r:null,  /* v5.25 (owner: 'these were ranked games'): a ranked game says RANKED and its rating (the bot plays rating/100), not QUICK */
   speed:sp,dfx:(S&&S.dfx)||'basic',fdt:REC_DT,
  me:{name:S&&S.name,r:S&&S.r,ro:S&&S.ro},opp:{name:G.opp&&G.opp.name,off:G.opp&&G.opp.off,def:G.opp&&G.opp.def},
  recOrder:REC_ROLE.recOrder,defOrder:'each snap has roles: the role (DL, LB or DB) of every defender in G.defs order; ADVANCED schemes use 3 to 7 linemen',snaps:[],flags:[],n:0};
 REC.cur=null}
const recQ=()=>{try{const l=qLbl(G);return l==='OT'?5:+String(l).slice(1)||0}catch(e){return 0}};
function recHead(){return{q:recQ(),clock:Math.round(G.clock),down:G.down,dist:Math.max(0,Math.round(G.fd-G.los)),los:rc1(G.los),bd:G.bd||0,score:[G.me,G.op]}}
function recSnap(type,rn,pa){
 if(!REC.arm||!G||recOnline()||!G.play)return;
 if(!REC.rec||REC.g!==G||REC.rec.done)recNew();
 REC.fresh=null;
 try{const L=REC.rec.snaps[REC.rec.snaps.length-1];if(L&&L.q>=1&&recQ()>L.q&&typeof pdaPartQ==='function')pdaPartQ()}catch(e){}   /* v4.34: a quarter ended: keep the recording so far (#85) */
 const R=REC.rec,p=G.play,di=d=>G.defs.indexOf(d),ri=r=>G.recs.indexOf(r),cp=REC_CP,ps=p.type==='pass'; /* a run play has no assignDef: no rush, cover or zone list (G.rush would be left over from an earlier snap) */
 const sn=Object.assign({n:++R.n},recHead(),{type:p.type,
  call:{name:cp&&cp.name||null,flip:G.flip?1:0,src:G.dfo?'BRAIN':G.cs||null},
  def:{id:G.def&&G.def.id||null,look:G.look&&G.look.id||null,fam:G.def&&G.def.fam||null},
  roles:G.defs.map(d=>d.k),
  truth:{rush:ps?G.rush.map(di):[],cover:ps?G.cover.map(c=>[di(c[0]),ri(c[1])]):[],zone:ps?G.zone.map(z=>[di(z[0]),z[1].dep,rc1(z[1].y),z[1].w]):[],T:rc2(p.T||0),protT:0,blk:G.recs.map((r,i)=>r.route==='block'?i:-1).filter(i=>i>=0)},
  frames:[],ev:[],res:null});
 if(ps){try{sn.truth.protT=rc2(protT())}catch(e){}}
 sn.sl=G.slant|0;   /* v3.76: the defense's slant (-1/0/+1) */
 if(pa)sn.pa=1;if(p.dr)sn.draw=1;if(G.pat)sn.pat=1;if(G.dfo)sn.off='opp';
 if(rn){sn.run={k:rn.k||null,hole:rn.hole?[rc1(rn.hole.x),rc1(rn.hole.y)]:null,g:rn.g!=null?rn.g:null,fl:!!G.flip};if(rn.c<0){sn.run.c=-1;sn.run.stuff=G.play&&G.play.stuff?1:0}}   /* v3.77: a QB SNEAK: the QB carries; stuff = the pile won */   /* v3.69: the gap picked (null = the play's default) and FLIP */
 R.snaps.push(sn);
 REC.cur={sn,p,next:REC_DT,sg:0,sel:null};
 recFrame(0);
 if(p.type==='run'&&!p.dr&&!p.jet)sn.ev.push({t:rc2(p.pz||0),k:'handoff'});
 recSel()}
function recFrame(force){
 const c=REC.cur;if(!c||!G||G.play!==c.p)return;
 const p=c.p,b=p.ball?p.ball:(p.ret&&p.ret.car)?p.ret.car:(p.runner||G.qb),f=[rc2(p.t),p.phase,rc1(b.x),rc1(b.y),rc1(G.qb.x),rc1(G.qb.y)];
 for(const r of G.recs){f.push(rc1(r.x),rc1(r.y))}for(const d of G.defs){f.push(rc1(d.x),rc1(d.y))}
 const fr=c.sn.frames,last=fr[fr.length-1];
 if(last&&last[0]===f[0]&&!force)return;
 if(last&&last[0]===f[0])fr[fr.length-1]=f;else fr.push(f)}
function recSel(){const c=REC.cur;if(!c||!G.dfo)return;const i=G.dfo.sel?G.defs.indexOf(G.dfo.sel):-1;if(i!==c.sel){c.sel=i;c.sn.ev.push({t:rc2(c.p.t),k:'sel',by:'d'+i})}}
function recEv(k,o){const c=REC.cur;if(!c||!G||G.play!==c.p||c.p.phase==='done')return;
 const e=Object.assign({t:rc2(c.p.t),k},o||{});c.sn.ev.push(e);recFrame(1)}
function recTick(){
 const c=REC.cur;if(!c)return;const p=G&&G.play;if(!p||p!==c.p){REC.cur=null;return}
 if(p.phase==='done')return;
 if(p.phase==='run'&&p.runner){const sg=ctrl.dir?Math.sign(ctrl.dir):ctrl.ptr?Math.sign(ctrl.sv||0):0;if(sg!==c.sg){c.sg=sg;recEv('swipe',{x:rc1(p.runner.x),y:rc1(p.runner.y),d:sg})}}
 if(G.dfo)recSel();
 if(p.t>=c.next-1e-9){recFrame(0);c.next=(Math.floor(p.t/REC_DT+1e-9)+1)*REC_DT}}
function recThrow(ax,ay){
 const c=REC.cur;if(!c||G.play!==c.p)return;const p=c.p,L=p.land;let to=p.it?G.recs.indexOf(p.it):-1;
 if(to<0){let bd=6;G.recs.forEach((r,i)=>{const d=Math.hypot(r.x-ax,r.y-ay);if(d<bd){bd=d;to=i}})}
 recEv('throw',{to,aim:[rc1(ax),rc1(ay)],land:[rc1(L.x),rc1(L.y)],bullet:G.bullet?1:0})}
const recCatch=r=>recEv('catch',{by:'r'+G.recs.indexOf(r)});
const recInt=car=>recEv('int',{by:'d'+G.defs.indexOf(car)});
const recJuke=r=>recEv('juke',{x:rc1(r.x),y:rc1(r.y)});
const recHand=()=>recEv('handoff');
function recTap(e){const c=REC.cur;if(!c||!G||G.mode!=='live')return;
 const q=pt(e),x=FLIP?cam.x+(W-q.x)/PPY:cam.x+q.x/PPY,y=(q.y+6-FT)/UNIT;if(isFinite(x)&&isFinite(y))recEv('tap',{x:rc1(x),y:rc1(y)})}
function recEnd(kind,x){
 const c=REC.cur;if(!c||!G||G.play!==c.p)return;const p=c.p,sn=c.sn,l=G.los;
 if(p.opt&&sn.run){sn.run.keep=p.opt.keep?1:0;sn.run.crash=p.opt.crash?1:0}   /* v3.81 READ OPTION: the read */
 const near=(list,o)=>{let b=null,bd=1e9;for(const d of list){const q=Math.hypot(d.x-o.x,d.y-o.y);if(q<bd){bd=q;b=d}}return b};
 if(kind==='incomplete')sn.ev.push({t:rc2(p.t),k:p.why==='BROKEN UP'?'bu':'inc',by:p.wby?'d'+G.defs.indexOf(p.wby):null});
 else if(kind==='sack'){const d=near(G.rush.length?G.rush:G.defs,G.qb);sn.ev.push({t:rc2(p.t),k:'sack',by:d?'d'+G.defs.indexOf(d):null})}
 else if(kind==='int'||kind==='pick6'){if(!sn.ev.some(e=>e.k==='int')){const d=p.ret&&p.ret.car||(p.land?near(G.defs,p.land):null);sn.ev.push({t:rc2(p.t),k:'int',by:d?'d'+G.defs.indexOf(d):null})}}
 else if(kind==='tackle'||kind==='oob')sn.ev.push({t:rc2(p.t),k:kind==='oob'?'oob':'tackle',by:p.tk?'d'+G.defs.indexOf(p.tk):null});
 else if(kind==='fumble')sn.ev.push({t:rc2(p.t),k:'fumble'});
 else if(kind==='td')sn.ev.push({t:rc2(p.t),k:'td'});
 recFrame(1);
 const pass=p.type==='pass'&&!p.dr,gain=kind==='td'?Math.round(100-l):(kind==='incomplete'||kind==='int'||kind==='pick6')?0:Math.round(x-l);
 const k=kind==='incomplete'?'inc':kind==='td'?'td':kind==='int'?'int':kind==='pick6'?'pick6':kind==='sack'?'sack':kind==='fumble'?'fumble':pass&&p.ct?'comp':'run';
 sn.res={k,yds:gain,fd:(kind!=='incomplete'&&kind!=='int'&&kind!=='pick6'&&(kind==='td'||l+gain>=G.fd))?1:0};
 if(p.ct)sn.res.air=Math.round(p.ct.x-l);
 REC.fresh=sn;REC.cur=null}
/* a kick, a punt, an onside kick or a kickoff: a short entry */
function recKickRaw(k,result){
 if(!REC.arm||!G||recOnline())return;
 if(!REC.rec||REC.g!==G||REC.rec.done)recNew();
 const e=Object.assign({n:++REC.rec.n,k},recHead(),{result});REC.rec.snaps.push(e);REC.fresh=e}
function recKickEnt(k,l){const t=k.type==='xp'?'xp':k.type==='fg'?'fg':'punt';
 recKickRaw(t,t==='punt'?{blk:k.blk?1:0,tb:k.tb?1:0,short:k.short?1:0,yds:rc1((k.land||0)-l)}:{ok:k.ok&&!k.blk?1:0,blk:k.blk?1:0})}
function recGameEnd(){
 REC.fresh=null;if(!REC.rec||REC.g!==G)return;REC.cur=null;
 REC.rec.done=true;REC.rec.final=[G.me,G.op];
 REC.arm=false;recSync()}
function recLeave(){REC.fresh=null;REC.arm=false;REC.rec=null;REC.cur=null;REC.g=null;recSync()}
const recHas=()=>!!(REC.rec&&REC.rec.snaps.length&&REC.g===G);
/* SAVE RECORDING: a JSON file; navigator.share with the file when the phone supports it, else a normal download */
function recName(){const d=new Date(),z=n=>String(n).padStart(2,'0');return'pigskin-rec-'+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'-'+z(d.getHours())+z(d.getMinutes())+'-v'+APP_VERSION+'.json'}
async function recSave(btn){
 if(!recHas())return;
 const R=REC.rec,txt=JSON.stringify(R),blob=new Blob([txt],{type:'application/json'}),name=recName(),size=blob.size;let done=false,msg='';
 try{
  const f=typeof File==='function'?new File([blob],name,{type:'application/json'}):null;
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});done=true}
 }catch(e){if(e&&e.name==='AbortError'){msg='NOT SAVED'}}
 if(!done&&!msg){
  try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{try{document.body.removeChild(a);URL.revokeObjectURL(u)}catch(e){}},1500);done=true}catch(e){msg='COULD NOT SAVE'}}
 REC.msg=done?'SAVED '+recKB(size):msg;
 if(btn){try{btn.textContent=REC.msg}catch(e){}}
 return{done,size,name}}
/* v3.36 SEND RECORDING: one tap writes ONE document gameRecs/{id} = {z,t,v,from,mode,snaps,flags,kb} (create only; the admin page reads it; rules in firestore.rules.recs-candidate, NOT published).
   z = base64 of the gzipped recording JSON (CompressionStream). Signed out or no verified Google e-mail: the note below and SAVE RECORDING still works. Over 900000 characters: not sent. The same recording (same number of snaps, same done flag) is not sent twice.
   It runs only from the button, uses no Math.random (the id comes from crypto) and never touches the game. */
const REC_ZMAX=900000;
async function recGz(txt){const cs=new CompressionStream('gzip'),w=cs.writable.getWriter(),rd=cs.readable.getReader();
 w.write(new TextEncoder().encode(txt));w.close();const parts=[];let n=0;
 for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);n+=x.value.length}
 const u=new Uint8Array(n);let o=0;for(const p of parts){u.set(p,o);o+=p.length}
 let b='';for(let i=0;i<n;i+=0x8000)b+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(b)}
function recDocId(){const a='abcdefghijklmnopqrstuvwxyz0123456789';let r='g';
 try{const u=new Uint8Array(14);crypto.getRandomValues(u);for(const x of u)r+=a[x%36]}catch(e){let k=Date.now();for(let i=0;i<14;i++){r+=a[k%36];k=Math.floor(k/36)+i*7+(REC.tt|0)}}
 return r}
async function recSend(btn){
 if(!recHas()||REC.sending)return;
 const R=REC.rec,say=(t,keep)=>{REC.sendMsg=t;if(btn){try{btn.textContent=t;btn.style.whiteSpace='normal';if(!keep)setTimeout(()=>{try{if(btn.textContent===t&&!REC.sending){btn.textContent=REC.sentTxt&&REC.sent&&REC.sent.r===R?REC.sentTxt:'SEND PLAY DATA';btn.style.whiteSpace=''}}catch(e){}},4500)}catch(e){}}};
 if(PDA.pending===R)PDA.pending=null;   /* v3.48: a manual send replaces the automatic one */
 const nS=R.snaps.length,dn=!!R.done;
 if(REC.sent&&REC.sent.r===R&&REC.sent.n===nS&&REC.sent.d===dn){say(REC.sentTxt,true);return}
 REC.sending=true;
 try{
  say('SENDING...',true);
  let c;try{c=await lnConn()}catch(e){let k='';try{k=lnKind(e)}catch(x){}say(k==='net'?'No connection. Use SAVE PLAY DATA.':'Could not send. Use SAVE PLAY DATA.');return}
  if(!c||!c.google||!c.email){say('SIGN IN WITH GOOGLE to send. SAVE PLAY DATA still works.');return}
  if(typeof CompressionStream!=='function'){say('This browser cannot compress. Use SAVE PLAY DATA.');return}
  const txt=JSON.stringify(R),z=await recGz(txt);
  if(z.length>REC_ZMAX){say('Too big to send, use SAVE PLAY DATA');return}
  const live=R.snaps.filter(x=>!x.k).length,fl=(R.flags||[]).length,kb=Math.max(1,Math.round(txt.length/1024));
  /* v5.25 (Build): the cloud document keeps the three modes the rules allow (a ranked game is a quick game there); the file inside (z) says 'ranked' */
  const doc={z,t:Date.now(),v:chV(),from:String(c.email).slice(0,120),mode:R.mode==='dfo'||R.mode==='quick'?R.mode:R.mode==='ranked'?'quick':'league',snaps:live,flags:fl,kb};
  try{const p='gameRecs/'+recDocId();await ttlSet(x=>c.ad.set(p,x),doc,TTL_DAYS.rec)}catch(e){   /* v4.10: expires in 90 days (da.js) */let k='';try{k=lnKind(e)}catch(x){}
   say(k==='denied'?'The cloud refused this. The new rules may not be published yet. Use SAVE PLAY DATA.':k==='net'?'No connection. Use SAVE PLAY DATA.':'Could not send. Use SAVE PLAY DATA.');return}
  REC.sentTxt='PLAY DATA SENT ('+Math.max(1,Math.round(z.length/1024))+' KB)';REC.sent={r:R,n:nS,d:dn};say(REC.sentTxt,true);
  return{doc}
 }catch(e){say('Could not send. Use SAVE PLAY DATA.')}
 finally{REC.sending=false}}
/* the SAVE RECORDING button on the final screen (endGame, dfoOver) and in MENU */
function recPost(){try{if(!recHas()||!devOn())return;   /* v3.61: play data goes to the admin page by itself (v3.48); SAVE / SEND PLAY DATA are owner tools */const post=$('post'),rows=post.querySelectorAll('.row'),row=rows[rows.length-1];
 const b=document.createElement('button');b.className='btn alt';b.id='bRec';b.textContent='SAVE PLAY DATA';b.addEventListener('click',()=>recSave(b));
 const s2=document.createElement('button');s2.className='btn alt';s2.id='bRecSend';s2.textContent='SEND PLAY DATA';s2.addEventListener('click',()=>recSend(s2));
 if(row){row.insertBefore(s2,row.firstChild);row.insertBefore(b,row.firstChild)}else{post.appendChild(b);post.appendChild(s2)}}catch(e){}}
const recPzBtn=()=>recHas()&&devOn()?`<div class="g2"><button class="bt fw" data-pz="rec">SAVE PLAY DATA</button><button class="bt fw" data-pz="recsend">${REC.sent&&REC.sent.r===REC.rec&&REC.sent.n===REC.rec.snaps.length&&REC.sent.d===!!REC.rec.done?REC.sentTxt:'SEND PLAY DATA'}</button></div>`:'';
function recDraw(){if(!recDot())return;const on=((G.t*1.5)|0)%2===0;cx.fillStyle=on?'#ff3b30':'#8a2a24';cx.beginPath();cx.arc(W-22,FT+10,4,0,6.2832);cx.fill();txt('DATA',W-14,FT+13,7,'#ff6b6b','left')}

/* ---------- v3.34 FLAG A PLAY: while a game is being recorded, a FLAG button (under the banner at the left) marks the play that just ended; one tap on a reason; the file gets snap.flag {why, at} and a top-level flags list of play numbers (n) ---------- */
const REC_WHY=[['open','TOO OPEN'],['sack','UNFAIR SACK'],['dumb','DEFENSE DID SOMETHING DUMB'],['mine','MY PLAYER DID SOMETHING WRONG'],['bug','LOOKED LIKE A BUG'],['other','OTHER']];
/* v4.37 (owner: "make feedback button be an option under device. default: off"): SETTINGS > DEVICE > FEEDBACK BUTTON (pixelPigskin.fbk, default OFF) */
const fbOn=()=>sgv('fbk',0)===1;   /* v4.46: set.js */
function fbRow(){const on=fbOn();return stRow('fbw','FEEDBACK BUTTON',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-fbk="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'On: a FEEDBACK button, lower left, marks the last play while play data is being collected.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-fbk]');if(!b)return;ssv('fbk',b.dataset.fbk==='1'?1:0);document.querySelectorAll('.fbw [data-fbk]').forEach(x=>{const v=(x.dataset.fbk==='1')===fbOn();x.classList.toggle('alt',!v);x.classList.toggle('sel',v);x.setAttribute('aria-pressed',v?'true':'false')});try{const t=b.closest('.fbw').querySelector('.tgl');if(t)t.setAttribute('aria-checked',String(fbOn()))}catch(x){}try{recFlagUi()}catch(x){}}catch(x){}});
function recFlagOk(){return !!(fbOn()&&REC.arm&&REC.fresh&&G&&REC.g===G&&REC.rec&&!recOnline()&&!G.lv&&G.mode!=='live'&&G.mode!=='kick'&&G.mode!=='kickaim'&&G.mode!=='over')}
function recFlagUi(){const ok=recFlagOk();ghC('bFlag','bt fl');ctlWant('bFlag',ok);ghT('bFlag',ok?(REC.fresh.flag?'NOTED':'FEEDBACK'):'')   /* v4.28: FLAG -> FEEDBACK (owner: a flag sounds like a penalty) */}
function recFlagDraw(){const e=$('gpz'),cur=REC.fresh&&REC.fresh.flag&&REC.fresh.flag.why;
 e.innerHTML=`<div class="shp" role="dialog" aria-label="Feedback on this play"><div class="lab">FEEDBACK ON THIS PLAY</div><div class="g2">${REC_WHY.map(w=>`<button class="bt fw${w[0]===cur?' sel':''}" data-pz="fl:${w[0]}"${w[0]===cur?' aria-pressed="true"':''}>${w[1]}</button>`).join('')}</div><button class="bt" data-pz="fl:x">CANCEL</button></div>`}
function recFlagOpen(){if(!recFlagOk()||GPZ.on||!GMD||DS.on||TURN.on||XP.on||HP.on||PC.on||document.querySelector('#app .screen.on'))return;
 gpClose();ctrl.ptr=false;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null;ctrl.dir=0;
 GPZ.on=true;GPZ.v='flag';recFlagDraw();$('gpz').classList.add('on');try{$('gpz').querySelector('.bt').focus()}catch(x){}}
function recToast(t){try{let e=$('flt');if(!e){e=document.createElement('div');e.id='flt';e.setAttribute('role','status');e.style.cssText='position:absolute;left:50%;top:calc(var(--bh,31px) + 12px);transform:translateX(-50%);z-index:60;background:#2b3a55;color:#fff;border:3px solid #fff;padding:8px 14px;font-size:13px;pointer-events:none;display:none';$('app').appendChild(e)}
 e.textContent=t;e.style.display='block';clearTimeout(REC.tt);REC.tt=setTimeout(()=>{e.style.display='none'},1400)}catch(x){}}
function recFlagPick(w){
 if(w==='x'){pzClose();return}
 if(!REC_WHY.some(x=>x[0]===w)||!REC.fresh||!REC.rec){pzClose();return}
 REC.fresh.flag={why:w,at:new Date().toISOString()};
 if(!REC.rec.flags.includes(REC.fresh.n)){REC.rec.flags.push(REC.fresh.n);REC.rec.flags.sort((a,b)=>a-b)}
 pzClose();recToast('NOTED');try{recFlagUi()}catch(e){}}
$('bFlag').addEventListener('click',()=>{$('bFlag').blur();recFlagOpen()});
