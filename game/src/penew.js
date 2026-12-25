/* v5.43 (#344) engine NEW: the PC engine's play pack (PPNEW, loaded later) through pe.js. Exhibition only (G.eng). Missing pack or an unsupported call: that snap is
   CLASSIC (PEN.fb). penReady lines the play up before the snap. The clock moves on screen and is charged once at the whistle. clockK .7: CLASSIC plays average
   1.75 game s, pack-1 plays 2.55 real s (measured, #344). Detail: the engine guide. */
const PEN={label:'NEW',clockK:.61,film:null,p:null,sig:'',cl:false,acts:[],el:0,c0:0,h0:false,kind:'lob',dir:0,fb:0,why:{},nd:0};   /* v5.50 (#367, Build): clockK .7 -> .61: NEW now steps at real time (no GAME SPEED), so a play lasts 2.89 s instead of about 1.75; .61 keeps a NEW play's clock cost at CLASSIC's 1.75 s (pe-new's own even value) */
const penPack=()=>typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.ver===1?PPNEW:null;
const penOn=()=>!!(G&&G.eng==='new'&&G.exh&&!G.rk&&!G.dfo&&!G.trn&&!G.online&&!OL.on);
let PEN_DEFS=null;const penDefs=()=>{const P=penPack();if(!P)return null;if(!PEN_DEFS)try{PEN_DEFS=new Set(P.list().defs)}catch(e){PEN_DEFS=new Set()}return PEN_DEFS};
const PEN_NO=new Set(['read','wing']);
function penCallOk(pl){if(!penOn())return true;const k=pl&&pl.run&&pl.run.k;return !(k&&PEN_NO.has(k))}
/* an unknown defense plays as its card (DEF_BMAP) */
function penDef(d){try{const L=penDefs();if(!penOn()||!d||!L||L.has(d.id))return d;const c=DEF_BMAP[d.id];const o=c&&L.has(c)?(DFA().find(x=>x.id===c)||DEFD.find(x=>x.id===c)):null;if(o){PEN.nd++;return o}}catch(e){}return d}
function penSig(){const cp=typeof callPlay==='function'?callPlay():null;return[G.los,G.down,G.fd,G.bd,G.pat?1:0,cp?cp.name:'',G.flip?1:0,G.mot?G.mot.i+':'+(G.mot.done?1:0):'',G.ckRun?1:0,G.ckHot?1:0,G.ckSw,G.def&&G.def.id,G.look&&G.look.id,G.rn&&G.rn.hole?Math.round(G.rn.hole.y*2):''].join('|')}
function penReady(){if(!penOn()||G.mode!=='presnap'||G.fake)return;const s=penSig();if(s===PEN.sig)return;PEN.sig=s;const e=peNow();if(e.ready)e.ready(peSetup(G.rn?'run':'pass'))}
/* v5.52 (#370, Build at the owner's word): NEW sends your QB TYPE (S.qbt, n3.js) as teams.me.qbType; pack 11+ reads it, older packs ignore it. CLASSIC never sees it. */
/* v5.56 (#390): and your POCKET (SETTINGS > NEW, n3Pocket: EASY / NORMAL / NFL) as moment.pocket; pack 12+ reads it, missing = NORMAL (by level). */
/* v5.60 (#400) THE NEXT PLAY'S LINE-UP. At the whistle of a play the drive goes on from (its banner then calls continueDrive), penNextSetup() does the next down's real
   pre-snap work now (callInit + formation: the CPU's defense and look are picked now and are the ones used at the snap; setPresnap skips them, so there are no extra
   draws and the game is identical with or without it), and returns the setup for the SUGGESTED play (sugIdx, CASUAL's PLAY CALL pick, in every mode). null when
   there is no next line-up: a score, a try, a turnover, a kick, a half or the game ending, a fake, online. penSetupFor() is the setup for what is called now, in the
   pre-snap (after a PLAY CALL, CHECK, motion or flip), for the shift (PPNEW.between(set state, setup, {shift:true})). Both draw nothing. */
function penNextSetup(){if(G&&G.pnx)return G.pnx.su;
 if(!penOn()||G.mode!=='banner'||!G.bn||G.bn.fn!==continueDrive||G.clock<=0||halfDue()||G.pat||G.fake)return null;
 callInit();formation();const i=sugIdx(),sp=i>=0&&S.plays[i]?S.plays[i]:null,cur=callPlay();
 PE_CALL=sp||cur;let su=null;try{su=peSetup(PE_CALL&&PE_CALL.run?'run':'pass')}finally{PE_CALL=null}
 if(su&&sp&&cur!==sp)su.call.spots=null;   /* the men on G are the mode's own call; the pack lines the suggested play up from its name */
 G.pnx={los:G.los,down:G.down,fd:G.fd,su,sug:sp?sp.name:null};return su}
function penSetupFor(){if(!penOn()||G.mode!=='presnap')return null;const cp=callPlay();return peSetup(cp&&cp.run?'run':'pass')}
/* v5.72 (#437) A HOT ROUTE LASTS TO THE SNAP. A hot route (n3.js n3Hot: a controller's RB + a receiver, keys 1-5) is an action on the lined-up play, PEN.p.
   penReady makes a new PEN.p whenever penSig changes, and some of those changes keep the same play: MOTION (the man going, then set), a CHECK FLIP, the CPU's look.
   v5.71 lost the hot route then (the new PEN.p had the called routes again). Now the HOT actions sent to PEN.p before the snap are kept (PEN.hots), and a new PEN.p for
   the SAME play (same spot, down, distance and call; not a run) gets them again. A new call, a CHECK SWAP / RUN or a new down clears them; so does the snap. */
function penHotKey(){const cp=typeof callPlay==='function'?callPlay():null;return[G.los,G.down,G.fd,cp?cp.name:'',G.ckRun?1:0,G.rn?1:0].join('|')}
function penHotKeep(p){if(!p||p.__hk)return p;const s0=p.step;p.__hk=1;
 p.step=function(dt,acts){try{if(acts&&!PEN.hre&&p.state&&p.state.phase==='pre')for(const a of acts)if(a&&a.t==='HOT'){if(!PEN.hots||PEN.hk!==penHotKey()){PEN.hots=[];PEN.hk=penHotKey()}PEN.hots.push(Object.assign({},a))}}catch(e){}return s0.apply(p,arguments)};return p}
function penHotRe(p){try{if(!p||!PEN.hots||!PEN.hots.length)return;if(PEN.hk!==penHotKey()||G.rn){PEN.hots=null;return}PEN.hre=1;const ev=p.step(0,PEN.hots.map(a=>Object.assign({},a)));if(ev&&ev.length&&typeof n3Ev==='function')n3Ev(ev)}catch(e){}finally{PEN.hre=0}}
function penPlay(su){const P=penPack();if(!P||!su){return{no:P?'no setup':'the play pack is not loaded'}}try{if(su.teams&&su.teams.me&&typeof n3QbType==='function')su.teams.me.qbType=n3QbType();if(su.moment&&typeof n3Pocket==='function')su.moment.pocket=n3Pocket();const c=P.check(su);if(!c.supported)return{no:c.reason};const p=P.play(su,{clockK:PEN.clockK});return p&&p.supported?{p:penHotKeep(p)}:{no:p&&p.reason||'?'}}catch(e){return{no:'pack error: '+e.message}}}
const penFall=why=>{PEN.cl=true;PEN.fb++;PEN.why[why]=(PEN.why[why]|0)+1};
/* phone receiver order WR1 WR2 WR3 RB TE -> the pack's WR1 WR2 WR3 TE RB; phone y -> lab y (the pack's ppnY inverse) */
const penRi=i=>i===3?4:i===4?3:i;
const PEN_W=160/3,PEN_HL=3.08;
/* v5.52 (#374) SEND LAST PLAY: the last NEW play's film (pack 11+: play.film(), JSON text, about 5-25 KB; PPNEW.replay(film) plays it again exactly).
   Kept at every whistle, also when the pack broke mid-play. penFilmShare() hands it to the share sheet as a .json file, else copies it; it resolves 'shared',
   'copied', 'saved' (a download) or 'none'. The PC engine chat reads it with tools/pack/film_look.js. */
function penFilmKeep(){try{const f=PEN.p&&PEN.p.film&&PEN.p.film();PEN.film=f?{txt:typeof f==='string'?f:JSON.stringify(f),pack:penPack()?penPack().pack:null,v:typeof APP_VERSION!=='undefined'?APP_VERSION:'',los:G.los,down:G.down,at:Date.now()}:null}catch(e){PEN.film=null}}
async function penFilmShare(){const f=PEN.film;if(!f||typeof navigator==='undefined')return'none';
 const nm='pixel-pigskin-play-v'+f.v+'-pack'+f.pack+'-'+new Date(f.at).toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';
 try{const file=new File([f.txt],nm,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Pixel Pigskin play'});return'shared'}}catch(e){if(e&&e.name==='AbortError')return'none'}
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(f.txt);return'copied'}}catch(e){}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f.txt],{type:'application/json'}));a.download=nm;document.body.appendChild(a);a.click();a.remove();return'saved'}catch(e){}return'none'}
function penLy(y){const d=y-20,a=Math.abs(d),s=Math.sign(d),m=PEN_W/2,q=a<=5?a*PEN_HL/5:PEN_HL+(a-5)*(m-PEN_HL)/15;return m+s*Math.min(m,q)}
peAdd({id:'new',
 ready:su=>{const r=penPlay(su);PEN.p=r.p||null;PEN.rdy=r.no||null;penHotRe(PEN.p)},
 start:su=>{PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.h0=!!G.hold;PEN.dir=0;PEN.kind='lob';
  if(!PEN.p||penSig()!==PEN.sig){const r=penPlay(su);PEN.p=r.p||null;if(!PEN.p){penFall(r.no||'?');return}penHotRe(PEN.p)}
  PEN.sig='';PEN.hots=null;const e0=PEN.p.step(0,[{t:'SNAP'}]);if(e0&&e0.length&&typeof n3Ev==='function')n3Ev(e0)},   /* v5.45 (#353): the view gets each step's events (n3.js) */
 step:dt=>{if(PEN.cl||!PEN.p){PE.list.classic.step(dt);return}
  const d=dt,a=PEN.acts;PEN.acts=[];   /* v5.50 (#367, Build): NEW steps at real time; GAME SPEED (0.5-1.0, CLASSIC's tuning) made the PC engine, already at NFL speed, play at about 60%: slow motion */
  if((ctrl.dir|0)!==PEN.dir){PEN.dir=ctrl.dir|0;a.push({t:'STEER',x:PEN.dir?.6:0,y:PEN.dir*.8})}
  try{const ev=PEN.p.step(d,a);if(ev&&ev.length&&typeof n3Ev==='function')n3Ev(ev)}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:PEN.p.setup||null,t:PEN.el};penFilmKeep();PEN.p=null;penFall('pack error');return}   /* the pack broke mid-play: CLASSIC plays this snap from the snap (its play was set up and is still at t 0); the clock keeps what it showed */
  PEN.el+=d;
  if(!G.pat){const q=G.qLen,fl=G.ot?0:q*(Math.ceil(PEN.c0/q-1e-9)-1);G.clock=Math.max(fl>0?fl:0,PEN.c0-Math.floor(PEN.el*PEN.clockK*100)/100)}
  if(!PEN.p.done())return;
  penFilmKeep();let r=null;try{r=PEN.p.result()}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:PEN.p.setup||null,t:PEN.el}}PEN.p=null;if(!r){penFall('pack error');return}G.clock=PEN.c0;G.hold=PEN.h0;if(G.play)G.play.phase='done';pePlayEnd(r)},
 act:{throw:(a,b)=>{if(PEN.cl)return PE.list.classic.act.throw(a,b);if(typeof a==='number')PEN.acts.push({t:'THROW_AT',x:a+10,y:penLy(b),kind:PEN.kind});else{const i=G.recs.indexOf(a);if(i>=0)PEN.acts.push({t:'THROW',target:penRi(i),kind:PEN.kind})}return true},
  juke:()=>{if(PEN.cl)return PE.list.classic.act.juke();PEN.acts.push({t:'JUKE'});return true},
  bullet:()=>{if(PEN.cl)return PE.list.classic.act.bullet();PEN.kind=PEN.kind==='bullet'?'lob':'bullet';G.bullet=PEN.kind==='bullet';return true},
  keep:()=>PEN.cl?PE.list.classic.act.keep():false,
  qbMove:(mx,my)=>{if(PEN.cl)return PE.list.classic.act.qbMove(mx,my);PEN.acts.push({t:'QBMOVE',x:+mx||0,y:+my||0});return true},
  qbJuke:(dx,dy)=>{if(PEN.cl)return PE.list.classic.act.qbJuke(dx,dy);PEN.acts.push({t:'JUKE'});return true},
  stick:(x,y)=>{if(PEN.cl)return false;PEN.acts.push({t:'QBMOVE',x:+x||0,y:+y||0},{t:'STEER',x:+x||0,y:+y||0});return true},
  pump:i=>{if(PEN.cl)return false;PEN.acts.push({t:'PUMP',target:penRi(i|0)});return true},
  pack:o=>{if(PEN.cl||!o||typeof o.t!=='string')return false;PEN.acts.push(o);return true}}});
