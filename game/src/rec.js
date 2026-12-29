/* ---------- v5.33 (#304, owner: 'yes' to one recorder): ONE GAME RECORDER. Every game that is not online is recorded in the replay format (rpf.js, Gameplay's:
   fmt 'pp-replay'), and everything that keeps a game reads that one recording:
   - PLAY DATA collection (pda.js) sends it: one gameRecs doc, the same 8 keys as before (z = the gzipped replay; the admin page knows it by its fmt);
   - SEND THIS GAME / SAVE REPLAY (rpu.js, developer switch only) send or save it;
   - the FEEDBACK button (SETTINGS > DEVELOPER > FEEDBACK BUTTON) marks the last play in it: play.flag {why, at} and R.flags (play indexes).
   The old recorder (v3.33 REC format: RECORD NEXT GAME, SAVE / SEND PLAY DATA, its hooks in the engine) is gone. The admin page still reads old REC documents.
   Reads the game only: rpf.js draws no random numbers and writes nothing to G, S or ctrl. ---------- */
const REC={tt:0};   /* the toast timer (FEEDBACK) */
let REC_CP=null;    /* the play the snap called (set in snap(), read by rpf.js) */
const RPR={g:null,last:null,q:0};   /* g = the game being recorded; last = the finished game's replay (until the next game) */
const recOnline=()=>!!(OL.on||(G&&G.online));
/* v5.38 (#300 stage 3): an ONLINE game (PLAY A FRIEND) is recorded too, with the developer switch on only (SAVE REPLAY / SEND THIS GAME on its final screen, rpu.js).
   Each phone keeps its own snaps (the phone with the ball runs the play on the engine), as an offline game keeps only yours. PLAY DATA (pda.js), FEEDBACK, HIGHLIGHTS and
   REPLAY LAST PLAY stay off online. */
const recSkip=()=>recOnline()&&!devOn();
/* v5.78 (#442): A STADIUM GAME is recorded too. Its plays are the pack's films (set-up and inputs, played again exactly by the same pack), not frames: a play has h, end and film = its place in R.films, the films as they are
   (not PPNEW.filmPack: in pack 29 it leaves out the rosters, and most of its films then play differently; gzipped a game is about as small without it); R.eng 'STADIUM', R.pack = the pack that made them. The reader: PPNEW.reel(R.films[i]). A snap PIXEL plays for STADIUM is recorded as ever. */
let REC_F=[];
{const o0=rpfOpen;rpfOpen=function(){try{if(n3Game()&&PEN.p)return}catch(e){quiet('rec:rpfOpen',e)}return o0.apply(this,arguments)}}
function recFilm(kind){try{const f=PEN.film;if(!recOn()||!n3Game()||!f||!f.txt||RPF.g.plays.length>=RPF.max)return;REC_F.push(f.txt);const cp=REC_CP,k=G.ka&&G.ka.type;
 RPF.g.plays.push({h:{n:RPF.g.plays.length+1,down:G.down,togo:rpr(Math.min(G.fd,100)-G.los),los:rpr(G.los),fd:rpr(G.fd),clock:rpr(G.clock),qLen:G.qLen,me:G.me,op:G.op,poss:G.poss||'me',play:k?k.toUpperCase():cp?cp.name:null,called:cp?cp.name:null,run:0,pa:0,def:G.def?{id:G.def.id,name:G.def.name||null,fam:G.def.fam||null}:null,level:typeof DIFF==='function'?DIFF():null,pat:G.pat?1:0,ot:G.ot?1:0},who:[],routes:{},f:[],ev:[],inp:[],end:{t:rpr(PEN.el),kind:kind||null},film:REC_F.length-1})}catch(e){quiet('rec:recFilm',e)}}
function recFilms(r){try{if(!r||!REC_F.length)return r;r.eng='STADIUM';r.pack=N3.pack;r.films=REC_F.map(t=>JSON.parse(t))}catch(e){quiet('rec:recFilms',e)}return r}
const recKB=n=>n>=1000*1024?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
const recQ=()=>{try{const l=qLbl(G);return l==='OT'?5:+String(l).slice(1)||0}catch(e){return 0}};
const recMode=r=>{try{if(r&&G){r.mode=recOnline()?'online':G.dfo?'dfo':G.rk?'ranked':G.exh?'quick':'league';r.rating=rkOf()&&rkOf().r!=null?Math.round(rkOf().r):null}}catch(e){quiet('rec:recMode',e)}return r};
const recOn=()=>!!(RPR.g&&RPR.g===G&&typeof RPF!=='undefined'&&RPF.on&&RPF.g);
/* a game starts: record it (not online) */
onGameStart('film',{after(){try{RPR.last=null;REC_F=[];try{RPU.last=null}catch(e){quiet('rec:startGame',e)}RPR.q=0;RPR.g=null;
 if(G&&!recSkip()&&typeof rpfStart==='function'){rpfStart({src:'phone'});RPR.g=G}}catch(e){quiet('rec:startGame',e)}}});
/* v5.35 (#312): DEFENSE ONLY (dfoStart) and a RESUMED game (gsResume) do not go through startGame: they are recorded too (a resumed game from the resume on),
   so HIGHLIGHTS and REPLAY LAST PLAY (hl.js) have their plays */
const recBegin=()=>{try{if(G&&!recSkip()&&!recOn()&&typeof rpfStart==='function'){RPR.last=null;REC_F=[];RPR.q=0;rpfStart({src:'phone'});RPR.g=G}}catch(e){quiet('rec:recBegin',e)}};
{const d0=dfoStart;dfoStart=function(){const out=d0.apply(this,arguments);recBegin();return out}}
{const r0=gsResume;gsResume=function(){const out=r0.apply(this,arguments);recBegin();return out}}
/* the end of the game (endGame, dfoOver): the replay is kept for the final screen */
function recGameEnd(){try{if(!recOn())return;const r=rpfStop();RPR.g=null;if(!r)return;recMode(r);recFilms(r);REC_F=[];r.done=true;r.final=[G.me,G.op];r.flags=r.flags||[];RPR.last=r}catch(e){quiet('rec:recGameEnd',e)}}
/* LEAVE GAME / ABANDON / SAVE AND EXIT: the recording goes */
function recLeave(){try{if(RPR.g&&typeof rpfStop==='function'&&RPF.g)rpfStop()}catch(e){quiet('rec:recLeave',e)}RPR.g=null;RPR.last=null;try{RPU.last=null}catch(e){quiet('rec:recLeave',e)}}
/* v5.38: an online game's final screen (olFin, both phones, also FRIEND LEFT) keeps the replay; leaving it (olLeave) drops it */
{const f0=olFin;olFin=function(){try{recGameEnd()}catch(e){quiet('rec:olFin',e)}return f0.apply(this,arguments)}}
{const l0=olLeave;olLeave=function(){try{recLeave()}catch(e){quiet('rec:olLeave',e)}return l0.apply(this,arguments)}}
/* the replay so far (a copy; the game keeps recording): a partial game, LEAVE THIS GAME's buttons */
function recSoFar(){try{if(!recOn())return null;const c=JSON.parse(JSON.stringify(rpfNow()));c.end={me:G.me,op:G.op,clock:Math.round(G.clock*100)/100,over:false,left:true};c.flags=c.flags||[];return recFilms(recMode(c))}catch(e){return null}}
/* the final screen (endGame, dfoOver): rpu.js adds its developer buttons */
function recPost(){}
/* a quarter starts: pda.js keeps a collected game so far (#85) */
{const s0=snap;snap=function(){const out=s0.apply(this,arguments);try{if(recOn()){const q=recQ();if(q!==RPR.q){const was=RPR.q;RPR.q=q;if(was&&typeof pdaPartQ==='function')pdaPartQ()}}}catch(e){quiet('rec:snap',e)}return out}}
/* ---------- FEEDBACK (v3.34 FLAG A PLAY, v4.28 FEEDBACK): while play data is being collected (or with the developer switch), a FEEDBACK button marks the play that just ended ---------- */
const REC_WHY=[['open','TOO OPEN'],['sack','UNFAIR SACK'],['dumb','DEFENSE DID SOMETHING DUMB'],['mine','MY PLAYER DID SOMETHING WRONG'],['bug','LOOKED LIKE A BUG'],['other','OTHER']];
/* v4.37 (owner: "make feedback button be an option under device. default: off"): SETTINGS > DEVELOPER > FEEDBACK BUTTON (pixelPigskin.fbk, default OFF) */
const fbOn=()=>devOn()&&sgv('fbk',0)===1;   /* v4.46: set.js; v6.26 (#655): a test tool */
function fbRow(){const on=fbOn();return stRow('fbw','FEEDBACK BUTTON',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-fbk="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'On: a FEEDBACK button, lower left, marks the last play while play data is being collected.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-fbk]');if(!b)return;ssv('fbk',b.dataset.fbk==='1'?1:0);document.querySelectorAll('.fbw [data-fbk]').forEach(x=>{const v=(x.dataset.fbk==='1')===fbOn();x.classList.toggle('alt',!v);x.classList.toggle('sel',v);x.setAttribute('aria-pressed',v?'true':'false')});try{const t=b.closest('.fbw').querySelector('.tgl');if(t)t.setAttribute('aria-checked',String(fbOn()))}catch(x){quiet('rec:on click',x)}try{recFlagUi()}catch(x){quiet('rec:on click',x)}}catch(x){quiet('rec:on click',x)}});
const recLastPlay=()=>{try{if(!recOn())return null;const P=rpfNow().plays;return P.length?P[P.length-1]:null}catch(e){return null}};
const recSends=()=>{try{return !!(PDA.want||devOn())}catch(e){return false}};   /* the recording will reach someone: a collected game, or the developer's SEND THIS GAME */
function recFlagOk(){return !!(fbOn()&&recSends()&&recLastPlay()&&G&&!recOnline()&&!G.lv&&G.mode!=='live'&&G.mode!=='kick'&&G.mode!=='kickaim'&&G.mode!=='over')}
function recFlagUi(){const ok=recFlagOk(),p=ok?recLastPlay():null;ghC('bFlag','bt fl');ctlWant('bFlag',ok);ghT('bFlag',ok?(p.flag?'NOTED':'FEEDBACK'):'')}
function recFlagDraw(){const p=recLastPlay(),e=$('gpz'),cur=p&&p.flag&&p.flag.why;
 e.innerHTML=`<div class="shp" role="dialog" aria-label="Feedback on this play"><div class="lab">FEEDBACK ON THIS PLAY</div><div class="g2">${REC_WHY.map(w=>`<button class="bt fw${w[0]===cur?' sel':''}" data-pz="fl:${w[0]}"${w[0]===cur?' aria-pressed="true"':''}>${w[1]}</button>`).join('')}</div><button class="bt" data-pz="fl:x">CANCEL</button></div>`}
function recFlagOpen(){if(!recFlagOk()||GPZ.on||!GMD||DS.on||TURN.on||XP.on||HP.on||PC.on||document.querySelector('#app .screen.on'))return;
 gpClose();ctrl.ptr=false;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null;ctrl.dir=0;
 GPZ.on=true;GPZ.v='flag';recFlagDraw();$('gpz').classList.add('on');try{$('gpz').querySelector('.bt').focus()}catch(x){quiet('rec:recFlagOpen',x)}}
function recToast(t){try{let e=$('flt');if(!e){e=document.createElement('div');e.id='flt';e.setAttribute('role','status');e.style.cssText='position:absolute;left:50%;top:calc(var(--bh,31px) + 12px);transform:translateX(-50%);z-index:60;background:#2b3a55;color:#fff;border:3px solid #fff;padding:8px 14px;font-size:13px;pointer-events:none;display:none';$('app').appendChild(e)}
 e.textContent=t;e.style.display='block';clearTimeout(REC.tt);REC.tt=setTimeout(()=>{e.style.display='none'},1400)}catch(x){quiet('rec:recToast',x)}}
function recFlagPick(w){
 if(w==='x'){pzClose();return}
 const p=recLastPlay();if(!REC_WHY.some(x=>x[0]===w)||!p){pzClose();return}
 p.flag={why:w,at:new Date().toISOString()};const g=rpfNow(),i=g.plays.indexOf(p);g.flags=g.flags||[];if(!g.flags.includes(i)){g.flags.push(i);g.flags.sort((a,b)=>a-b)}
 pzClose();recToast('NOTED');try{recFlagUi()}catch(e){quiet('rec:recFlagPick',e)}}
$('bFlag').addEventListener('click',()=>{$('bFlag').blur();recFlagOpen()});
/* ---------- sending: gzip + base64 (CompressionStream), the gameRecs document id, the file name ---------- */
const REC_ZMAX=900000;   /* characters of z; a full game is about 50 KB (measured v5.33: 27-30 plays, 37-40 KB gzipped) */
async function recGz(txt){const cs=new CompressionStream('gzip'),w=cs.writable.getWriter(),rd=cs.readable.getReader();
 w.write(new TextEncoder().encode(txt));w.close();const parts=[];let n=0;
 for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);n+=x.value.length}
 const u=new Uint8Array(n);let o=0;for(const p of parts){u.set(p,o);o+=p.length}
 let b='';for(let i=0;i<n;i+=0x8000)b+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(b)}
function recDocId(){const a='abcdefghijklmnopqrstuvwxyz0123456789';let r='g';
 try{const u=new Uint8Array(14);crypto.getRandomValues(u);for(const x of u)r+=a[x%36]}catch(e){let k=Date.now();for(let i=0;i<14;i++){r+=a[k%36];k=Math.floor(k/36)+i*7+(REC.tt|0)}}
 return r}
function recName(){const d=new Date(),z=n=>String(n).padStart(2,'0');return'pigskin-replay-'+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'-'+z(d.getHours())+z(d.getMinutes())+'-v'+APP_VERSION+'.json'}
/* the gameRecs document: {z,t,v,from,mode,snaps,flags,kb} (firestore.rules unchanged); mode is one of the three the rules allow (a ranked game is 'quick' there; z says 'ranked') */
const recDocMode=R=>R&&R.mode==='dfo'?'dfo':R&&(R.mode==='quick'||R.mode==='ranked'||R.mode==='online')?'quick':'league';   /* v5.38: the rules' three doc modes; the replay inside says 'online' */
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RPR,recSoFar,recFlagOk,recFlagPick,recLastPlay,recDocMode})}catch(e){quiet('rec:start',e)}})}catch(e){quiet('rec:start',e)}
