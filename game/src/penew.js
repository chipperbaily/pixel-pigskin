/* v5.43 (#344) engine NEW: the PC engine's play pack (PPNEW, loaded later) through pe.js. Exhibition only (G.eng). Missing pack or an unsupported call: that snap is
   CLASSIC (PEN.fb). penReady lines the play up before the snap. The clock moves on screen and is charged once at the whistle. clockK .7: CLASSIC plays average
   1.75 game s, pack-1 plays 2.55 real s (measured, #344). Detail: the engine guide. */
const PEN={label:'NEW',clockK:.61,film:null,p:null,sig:'',cl:false,acts:[],el:0,c0:0,h0:false,kind:'lob',dir:0,fb:0,why:{},nd:0};   /* v5.50 (#367, Build): clockK .7 -> .61: NEW now steps at real time (no GAME SPEED), so a play lasts 2.89 s instead of about 1.75; .61 keeps a NEW play's clock cost at CLASSIC's 1.75 s (pe-new's own even value) */
const penPack=()=>typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.ver===1?PPNEW:null;
/* v5.80 (#485): a league game too. Build sets G.eng 'new' on a league game only when the league's engine is STADIUM and the pack is loaded, so old leagues never get here. */
/* v5.91 (#439 stage C1, Build): the TRAINING ROOM too (your play; FLIP SIDES is G.dfo and stays CLASSIC) */
const penOn=()=>!!(G&&G.eng==='new'&&!G.rk&&!G.dfo&&!G.online&&!OL.on);
let PEN_DEFS=null;const penDefs=()=>{const P=penPack();if(!P)return null;if(!PEN_DEFS)try{PEN_DEFS=new Set(P.list().defs)}catch(e){PEN_DEFS=new Set()}return PEN_DEFS};
const PEN_NO=new Set(['read','wing']);
function penCallOk(pl){if(!penOn())return!pxOut(pl);const k=pl&&pl.run&&pl.run.k;return !(k&&PEN_NO.has(k))}
/* an unknown defense plays as its card (DEF_BMAP) */
function penDef(d){try{const L=penDefs();if(!penOn()||!d||!L||L.has(d.id))return d;const c=DEF_BMAP[d.id];const o=c&&L.has(c)?(DFA().find(x=>x.id===c)||DEFD.find(x=>x.id===c)):null;if(o){PEN.nd++;return o}}catch(e){quiet('penew:penDef',e)}return d}
function penSig(){const cp=typeof callPlay==='function'?callPlay():null;return[G.los,G.down,G.fd,G.bd,G.pat?1:0,cp?cp.name:'',G.flip?1:0,G.mot?G.mot.i+':'+(G.mot.done?1:0):GPB.on()?'go'+(G.goN|0):'',G.ckRun?1:0,G.ckHot?1:0,G.ckSw,G.def&&G.def.id,G.look&&G.look.id,G.rn&&G.rn.hole?Math.round(G.rn.hole.y*2):''].join('|')}
function penReady(){if(!penOn()||G.mode!=='presnap'||G.fake)return;const s=penSig();if(s===PEN.sig)return;PEN.sig=s;const e=peNow();if(e.ready)e.ready(peSetup(G.rn?'run':'pass'))}
/* v5.95 (#611) THE DEFENSE WALKS BEFORE THE SNAP (pack 59+, setup.def.move: pe.js peMoves). Time must run in the pack while the men are lined up. Only on a play where somebody has
   something to do (play.moves), so every other play and every older pack is not touched; not under a sheet or MENU, not while the men still walk up. Without the page (bots) nothing runs here. */
function penWait(dt){const p=PEN.p;if(!p||!p.moves||!(dt>0)||typeof n3Pre!=='function')return;try{if(n3Pre()&&!gpLayer()&&!n3Walk())p.step(dt,[])}catch(e){quiet('penew:penWait',e)}}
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
 p.step=function(dt,acts){try{if(acts&&!PEN.hre&&p.state&&p.state.phase==='pre')for(const a of acts)if(a&&a.t==='HOT'){if(!PEN.hots||PEN.hk!==penHotKey()){PEN.hots=[];PEN.hk=penHotKey()}PEN.hots.push(Object.assign({},a))}}catch(e){quiet('penew:step',e)}return s0.apply(p,arguments)};return p}
function penHotRe(p){try{if(!p||!PEN.hots||!PEN.hots.length)return;if(PEN.hk!==penHotKey()||G.rn){PEN.hots=null;return}PEN.hre=1;const ev=p.step(0,PEN.hots.map(a=>Object.assign({},a)));if(ev&&ev.length&&typeof n3Ev==='function')n3Ev(ev)}catch(e){quiet('penew:penHotRe',e)}finally{PEN.hre=0}}
function penPlay(su){const P=penPack();if(!P||!su){return{no:P?'no setup':'the play pack is not loaded'}}try{if(su.teams&&su.teams.me&&typeof n3QbType==='function')su.teams.me.qbType=n3QbType();if(su.moment&&typeof n3Pocket==='function')su.moment.pocket=G&&(G.ko||G.daily)?'NORMAL':n3Pocket();const c=P.check(su);if(!c.supported)return{no:c.reason};const p=P.play(su,{clockK:PEN.clockK});return p&&p.supported?{p:penHotKeep(p)}:{no:p&&p.reason||'?'}}catch(e){return{no:'pack error: '+e.message}}}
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
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(f.txt);return'copied'}}catch(e){/*fine: no clipboard here, so it is saved as a file next*/}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f.txt],{type:'application/json'}));a.download=nm;document.body.appendChild(a);a.click();a.remove();return'saved'}catch(e){quiet('penew:penFilmShare',e)}return'none'}
function penLy(y){const d=y-20,a=Math.abs(d),s=Math.sign(d),m=PEN_W/2,q=a<=5?a*PEN_HL/5:PEN_HL+(a-5)*(m-PEN_HL)/15;return m+s*Math.min(m,q)}
/* #775 (owner, Dec 29: no more fumbles): a pack that still has them: the ball stays in his arms and the tackle counts. Before the view sees the step: the event turns into a plain hit, the end into a run or a catch */
function penNoFum(p,ev){if(FUM_ON||!ev)return;for(const e of ev)if(e&&(e.type==='FUMBLE'||e.type==='FUMBLE_KEPT')){const s=p.state,b=s&&s.ball,r=s&&s.players&&s.players.find(q=>q.id===e.runner);e.type='CONTACT';
 if(s&&s.outcome==='FUMBLE'){s.outcome=s.run||(r&&r.pos==='QB')?'RUSH':'COMPLETE';if(b&&r){b.state='carried';b.carrier=r.id}}}}
peAdd({id:'new',
 ready:su=>{const r=penPlay(su);PEN.p=r.p||null;PEN.rdy=r.no||null;penHotRe(PEN.p)},
 start:su=>{PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.h0=!!G.hold;PEN.dir=0;PEN.kind='lob';
  if(!PEN.p||penSig()!==PEN.sig||!!(su&&su.call&&su.call.run)!==!!PEN.p.state.run){   /* v5.98 (#626): the RUN button on a called pass: the men lined up are the pass's, so the run is made now */
   const r=penPlay(su);PEN.p=r.p||null;if(!PEN.p){penFall(r.no||'?');return}penHotRe(PEN.p)}
  PEN.sig='';PEN.hots=null;const e0=PEN.p.step(0,[{t:'SNAP'}]);if(e0&&e0.length&&typeof n3Ev==='function')n3Ev(e0)},   /* v5.45 (#353): the view gets each step's events (n3.js) */
 step:dt=>{if(PEN.cl||!PEN.p){PE.list.classic.step(dt);return}
  const d=dt,a=PEN.acts;PEN.acts=[];   /* v5.50 (#367, Build): NEW steps at real time; GAME SPEED (0.5-1.0, CLASSIC's tuning) made the PC engine, already at NFL speed, play at about 60%: slow motion */
  if((ctrl.dir|0)!==PEN.dir){PEN.dir=ctrl.dir|0;a.push({t:'STEER',x:PEN.dir?.6:0,y:PEN.dir*.8})}
  try{const ev=PEN.p.step(d,a);penNoFum(PEN.p,ev);if(ev&&ev.length&&typeof n3Ev==='function')n3Ev(ev)}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:PEN.p.setup||null,t:PEN.el};penFilmKeep();PEN.p=null;penFall('pack error');return}   /* the pack broke mid-play: CLASSIC plays this snap from the snap (its play was set up and is still at t 0); the clock keeps what it showed */
  PEN.el+=d;
  if(!G.pat){const q=G.qLen,fl=G.ot?0:q*(Math.ceil(PEN.c0/q-1e-9)-1);G.clock=Math.max(fl>0?fl:0,PEN.c0-Math.floor(PEN.el*PEN.clockK*100)/100)}
  if(!PEN.p.done())return;
  penFilmKeep();let r=null;try{r=PEN.p.result();if(r&&r.kind==='fumble'&&!FUM_ON)r.kind='tackle'}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:PEN.p.setup||null,t:PEN.el}}PEN.p=null;if(!r){penFall('pack error');return}try{const q=r.eng&&r.eng.shift,d=q&&q.real&&DEFD.find(x=>x.id===q.to);if(d)G.def=d}catch(e){quiet('penew:shift',e)}   /* #853: they really changed the call: its name after the play, and the tips and habits count it */
  G.clock=PEN.c0;G.hold=PEN.h0;if(G.play)G.play.phase='done';pePlayEnd(r)},
 act:{throw:(a,b)=>{if(PEN.cl)return PE.list.classic.act.throw(a,b);if(typeof a==='number')PEN.acts.push({t:'THROW_AT',x:a+10,y:penLy(b),kind:PEN.kind});else{const i=G.recs.indexOf(a);if(i>=0)PEN.acts.push({t:'THROW',target:penRi(i),kind:PEN.kind})}return true},
  juke:()=>{if(PEN.cl)return PE.list.classic.act.juke();PEN.acts.push({t:'JUKE'});return true},
  bullet:()=>{if(PEN.cl)return PE.list.classic.act.bullet();PEN.kind=PEN.kind==='bullet'?'lob':'bullet';G.bullet=PEN.kind==='bullet';return true},
  keep:()=>PEN.cl?PE.list.classic.act.keep():false,
  qbMove:(mx,my)=>{if(PEN.cl)return PE.list.classic.act.qbMove(mx,my);PEN.acts.push({t:'QBMOVE',x:+mx||0,y:+my||0});return true},
  qbJuke:(dx,dy)=>{if(PEN.cl)return PE.list.classic.act.qbJuke(dx,dy);PEN.acts.push({t:'JUKE'});return true},
  stick:(x,y)=>{if(PEN.cl)return false;PEN.acts.push({t:'QBMOVE',x:+x||0,y:+y||0},{t:'STEER',x:+x||0,y:+y||0});return true},
  pump:i=>{if(PEN.cl)return false;PEN.acts.push({t:'PUMP',target:penRi(i|0)});return true},
  pack:o=>{if(PEN.cl||!o||typeof o.t!=='string')return false;PEN.acts.push(o);return true}}});

/* v5.77 (#457) FIELD GOALS AND EXTRA POINTS ON STADIUM (pack 28+). On STADIUM a field goal or an extra point is a pack play: the kick screen opens as before
   (G.mode 'kickaim', G.ka, the kick formation), with G.ka.pen = 1 and PEN.p = the pack's kick play (state.kick, phase pre). The pack's drag (PPNEW.touch), pad
   (PPNEW.kickInput) and KICKS AUTO send their actions through INP.pack / PEN.acts; INP.kick(dx, dy) (the old pull: the bots, tests) is turned into the pack's KICK
   (power dy / 140, aim -dx / 100, as kickFire reads them). Each frame penKickStep steps the play; when it is over, penKickEnd books it exactly as kickFire does (the
   made / tried count, the LAST PLAY label, 5 s off the clock for a field goal) and hands it to updateKick, so the points, the next spot, the banners and the recap are
   PIXEL's own. Packs before 28 have no kick play: their kicks stay PIXEL's. The SAFE / BLOCK call is drawn as PIXEL draws it (the same dice) and sent as kick.call; kBlockChance's number rides as kick.blockP. A pack that refuses
   the kick or breaks mid-kick: that kick is PIXEL's (PEN.fb, PEN.why). A fake field goal, PIXEL games and every other kick are unchanged. */
const penKickOk=t=>{try{if(!penOn()||(t!=='fg'&&t!=='xp')||G.fake)return false;const P=penPack();return!!(P&&P.check&&(+P.pack||0)>=28)}catch(e){return false}};   /* packs before 28 have no kick play */
{const s0=startKickAim;startKickAim=function(type){if(!penKickOk(type))return s0.apply(this,arguments);
 const dist=type==='xp'?33:fgDist(),wind=(G.wind&&!OL.on&&!G.online)?G.wind.c+Math.round(grnd(-1,1)*2)/2:Math.round(grnd(-6,6)*2)/2,al=windAl();
 const bp=kBlockChance(type,dist),kd=grn()<bp?'BLOCK':'SAFE';
 kickFormation(type==='xp'?110-dist+7:G.los,kd==='BLOCK');
 let p=null,no='?';try{const su=peSetup('pass');su.kick={type,wind:{c:G.wind?G.wind.c:wind,a:al},call:kd,blockP:bp,k:{acc:RO().k.acc,rng:RO().k.rng}};if(type==='xp')su.spot.los=85;
  const r=penPlay(su);p=r.p||null;no=r.no||'?'}catch(e){no='pack error: '+e.message}
 G.ka={type,dist,wind,al,kd,rt:0,maxR:40+RO().k.rng*3.5+al};G.mode='kickaim';ctrl.kaim=null;
 if(p){G.ka.pen=1;PEN.p=p;PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.sig='';PEN.hots=null}else{PEN.fb=(PEN.fb|0)+1;PEN.why[no]=(PEN.why[no]|0)+1}
 updCtl();if(kicksAuto()&&!(G.tut&&TUT.on)){if(p)PEN.acts.push({t:'KICK',auto:1});else autoKick()}}}
{const k0=kickFire;kickFire=function(dx,dy){const a=G&&G.ka;if(a&&a.pen&&G.mode==='kickaim'){if(a.type==='puntret'||a.type==='koret')PEN.acts.push({t:'SNAP'},{t:'AUTO'});else PEN.acts.push({t:'KICK',power:clamp(dy/140,.05,1),aim:clamp(-dx/100,-1,1)});return}return k0.apply(this,arguments)}}
function penKickStep(dt){const a=G.ka;if(!PEN.p){a.pen=0;return}const acts=PEN.acts;PEN.acts=[];let ev=null;
 try{ev=PEN.p.step(dt,acts)}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:PEN.p.setup||null,t:PEN.el};PEN.p=null;a.pen=0;penKickPixel();return}
 if(ev&&ev.length&&typeof n3Ev==='function')n3Ev(ev);PEN.el+=dt;
 if(!PEN.p.done())return;penFilmKeep();let r=null;try{r=PEN.p.result()}catch(e){PEN.err=(PEN.err|0)+1}PEN.p=null;
 if(!r){a.pen=0;penKickPixel();return}if(a.type==='punt')penPuntEnd(r);else if(a.type==='puntret')penRetEnd(r);else if(a.type==='ko')penKoEnd(r);else if(a.type==='koret')penKoRetEnd(r);else penKickEnd(r)}
/* the pack broke mid-kick: PIXEL kicks it with a fair pull (the bots' pull) */
function penKickPixel(){const a=G.ka;if(!a)return;if(a.type==='punt'){G.ka=null;G.mode='presnap';PEN.fbK=1;doKick('punt');return}if(a.type==='puntret'){const x=a.next;G.ka=null;PEN.od=null;startMyDrive(x);return}if(a.type==='ko'){G.ka=null;G.mode='banner';PEN.ko0(25);return}if(a.type==='koret'){G.ka=null;G.mode='banner';PEN.myDrive(25);return}const pw=Math.min(1,a.dist/a.maxR*1.04),ao=-a.wind*a.dist*.014;kickFire(-ao*10,140*pw)}
function penKickEnd(r){const a=G.ka;if(!a)return;const t=a.type,blk=!!r.blocked,ok=!!r.good&&!blk,sx=t==='xp'?110-a.dist:G.los-7;
 G.st[t==='xp'?'xp':'fg'][1]++;if(ok)G.st[t==='xp'?'xp':'fg'][0]++;
 G.rev={n:(t==='xp'?'EXTRA POINT':'FIELD GOAL')+({SAFE:'',BLOCK:' VS A BLOCK TRY',RUSH:' VS A RUSH'}[a.kd]||''),l:null};
 G.kick=blk?{type:t,dist:a.dist,t:0,dur:.01,ok:false,blk:1,sx,fx:sx+2.5,fy:20}:{type:t,dist:a.dist,t:0,dur:.01,ok,sx,fx:110,fy:20,pen:r};
 PEN.kick=r;G.ka=null;ctrl.kaim=null;G.mode='kick';if(t==='fg'){const fl=G.fgl==='half'?G.qLen*2:0;G.clock=Math.max(fl,G.clock-5);G.fgl=null}engEmit('KICK',{type:'fg'})}
{const g0=gameStep;gameStep=function(dt){try{if(G&&G.mode==='kickaim'&&G.ka&&G.ka.pen)penKickStep(Math.min(.05,+dt||0))}catch(e){quiet('penew:gameStep',e)}return g0.apply(this,arguments)}}

/* v5.77 (#459) PUNTS AND PUNT RETURNS ON STADIUM (pack 29+). MY PUNT: doKick('punt' | 'short') on STADIUM opens a pack punt (PUNT DEEP and SHORT are one punt there:
   the drag's power decides) the same way as a field goal: G.mode 'kickaim', G.ka = {type: 'punt', pen: 1}, PEN.p = the punt play. At its end (penPuntEnd) the result's x
   (where the ball is next, MY yards) gives them the ball at their own 100 - x; a return touchdown is theirs (6, their extra point simulated as after a pick six); 4 s off
   the clock, as PIXEL's punt. THEIR PUNT: their simulated drive (simOpp / lg-drive's simOppDrv, unchanged) still decides THAT they punt and from where; when it ends in a
   punt, startMyDrive does not place my ball at the simulator's spot: a pack PUNT RETURN is played from their punt line (their last play's spot, in my yards 100 - line),
   and its x is my new spot (a touchback 20; a return touchdown is mine: scoreTD). No extra clock (the drive's time already has the punt). The bots' kick pull, INP.kick,
   is the pack's SNAP + AUTO on a return (a return starts with a SNAP: the tap). KICKS AUTO: {t: 'KICK', auto: 1} on my punt, SNAP + {t: 'AUTO'} on theirs. A refused or broken punt or return is PIXEL's (my punt: doKick
   as before; theirs: the simulator's spot). Online, PIXEL games and packs before 29: unchanged. */
const penPuntOk=()=>{try{if(!penOn()||G.fake)return false;const P=penPack();return!!(P&&P.check&&(+P.pack||0)>=29)}catch(e){return false}};
{const d0=doKick;doKick=function(type){if(!((type==='punt'||type==='short')&&!PEN.fbK&&penPuntOk()&&G&&G.mode==='presnap'&&!(OL.on&&OL.wd)))return(PEN.fbK=0,d0.apply(this,arguments));
 hnKick();let p=null,no='?';const al=windAl(),R=40+RO().k.rng*3.5+al;
 try{const su=peSetup('pass');su.kick={type:'punt',wind:{c:G.wind?G.wind.c:0,a:al}};const r=penPlay(su);p=r.p||null;no=r.no||'?'}catch(e){no='pack error: '+e.message}
 if(!p){PEN.fb=(PEN.fb|0)+1;PEN.why[no]=(PEN.why[no]|0)+1;return d0.apply(this,arguments)}
 G.ka={type:'punt',dist:R,wind:0,al,kd:'SAFE',rt:0,maxR:R,pen:1};G.mode='kickaim';ctrl.kaim=null;PEN.p=p;PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.sig='';PEN.hots=null;
 updCtl();if(kicksAuto()&&!(G.tut&&TUT.on))PEN.acts.push({t:'KICK',auto:1})}}
const PEN_PEND={RETURN:'PUNT RETURNED',RETURN_OOB:'PUNT RETURNED OUT OF BOUNDS',RETURN_TD:'PUNT RETURNED FOR A TOUCHDOWN',FAIR_CATCH:'FAIR CATCH',DOWNED:'PUNT DOWNED',OOB:'PUNT OUT OF BOUNDS',TOUCHBACK:'PUNT · TOUCHBACK',BLOCKED:'PUNT IS BLOCKED!',NO_KICK:'NO PUNT'};
function penPuntRc(r){try{G.recap={kind:'punt',dist:Math.round(+r.gross||+r.net||0)};RC_SHOW=true}catch(e){G.recap=null}}
function penPuntEnd(r){const a=G.ka;G.ka=null;ctrl.kaim=null;PEN.kick=r;G.mode='banner';G.clock=Math.max(0,G.clock-4);engEmit('KICK',{type:'punt'});penPuntRc(r);
 const x=clamp(Math.round(+r.x||0),0,100);
 if(r.td||x<=0){const xp=!G.ot&&grn()<oppXp(),pts=G.ot?6:xp?7:6;addSc('op',pts);engEmit('THEY_SCORE',{pts,how:'punt'});if(!G.ot&&G.clock>0)gsWrite({k:'me',x:25});
  showBanner('PUNT RETURNED FOR A TOUCHDOWN','THEIR BALL CARRIER WENT ALL THE WAY\n'+(G.ot?'':xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED'),2.4,()=>{if(G.ot){endGame();return}if(G.clock<=0){timeUp();return}startMyDrive(25)},'#ff6b6b');return}
 const st=clamp(100-x,1,99),net=Math.round(+r.net||0);gsWrite({k:'opp',x:st});
 showBanner(r.end==='BLOCKED'?PEN_PEND.BLOCKED:r.end==='TOUCHBACK'?PEN_PEND.TOUCHBACK:(PEN_PEND[r.end]||'PUNT')+(net>0&&r.end!=='TOUCHBACK'?' · NET '+net+' YDS':''),oppBall(st),1.6,()=>oppPossession(st),r.end==='BLOCKED'?'#ff6b6b':undefined)}
/* their drive: the simulators' result is kept (unchanged) so the punt can be handed over */
{const a0=simOpp;simOpp=function(start){const s=a0.apply(this,arguments);try{PEN.od=s;PEN.odS=start}catch(e){quiet('penew:simOpp',e)}return s}}
{const a1=simOppDrv;simOppDrv=function(start){const s=a1.apply(this,arguments);try{PEN.od=s;PEN.odS=start}catch(e){quiet('penew:simOppDrv',e)}return s}}
function penPuntLine(s,start){try{if(s.drv&&s.pl&&s.pl.length){const L=s.pl[s.pl.length-1];if(L&&L.tg==='punt'||L&&+L.sp>0)return clamp(+L.sp,1,95)}return clamp(Math.min(start+(+s.yd||0),92),1,95)}catch(e){return null}}
{const m0=startMyDrive;startMyDrive=function(x){const s=PEN.od,st=PEN.odS;PEN.od=null;
 if(s&&(s.kind==='td'||s.kind==='fg')&&x===25&&penKoOk())return penKoRet(x,m0);   /* v5.80: after their score they kick off to me */
 if(!s&&x===25&&!G.ot&&penKoOk())return penKoRet(x,m0);   /* v5.80: the 2nd half, after a pick six or a punt / kickoff return touchdown, a resume before their kickoff */
 if(!(s&&s.kind==='pt'&&s.sub==='punt'&&penPuntOk()&&G&&!G.dfo&&!G.online))return m0.apply(this,arguments);
 const line=penPuntLine(s,st);if(line==null)return m0.apply(this,arguments);
 const L=clamp(100-line,5,99);let p=null,no='?';
 try{G.rev=null;G.ro=0;newSeries(L);formation();G.poss='me';const su=peSetup('pass');su.spot.los=L;su.kick={type:'puntret',wind:{c:G.wind?G.wind.c:0,a:windAl(true)},k:oppK()};const r=penPlay(su);p=r.p||null;no=r.no||'?'}catch(e){no='pack error: '+e.message}
 if(!p){PEN.fb=(PEN.fb|0)+1;PEN.why[no]=(PEN.why[no]|0)+1;return m0.apply(this,arguments)}
 G.ka={type:'puntret',dist:0,wind:0,al:0,kd:'SAFE',rt:0,maxR:1,pen:1,next:x};G.mode='kickaim';ctrl.kaim=null;PEN.p=p;PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.sig='';PEN.hots=null;
 updCtl();if(kicksAuto()&&!(G.tut&&TUT.on))PEN.acts.push({t:'SNAP'},{t:'AUTO'})}
 PEN.myDrive=m0}
function penRetEnd(r){const a=G.ka;G.ka=null;ctrl.kaim=null;PEN.kick=r;G.mode='banner';penPuntRc(r);const x=clamp(Math.round(+r.x||0),0,100);
 if(r.td||x>=100){G.los=Math.min(99,G.los);scoreTD();return}
 const n=clamp(x,1,99),ry=Math.round(+r.retYds||0);gsWrite({k:'me',x:n});
 showBanner((PEN_PEND[r.end]||'PUNT')+(ry>0&&/RETURN/.test(r.end||'')?' '+ry+' YDS':''),myBall(n),1.2,()=>PEN.myDrive(n))}


/* v5.80 (#465, #466) KICKOFFS AND KICKOFF RETURNS ON STADIUM (pack 30+). PIXEL shows no kickoff: every drive after one starts at the 25. On STADIUM a kickoff is a
   pack play (the NFL's 2025-26 kickoff; drives then start at about the 30). MINE (kick: {type: 'ko'}): kickDeep (after my score, when I don't go onside), the 2nd half when
   they receive, and the opening kick when they receive. THEIRS (kick: {type: 'koret'}, my man returns it): after their touchdown or field goal, the 2nd half when I
   receive, the opening kick when I receive, after a pick six or a return touchdown. KICKS AUTO (the default): PPNEW.kickNow settles it at once, nothing to watch, one
   result line (1 s); MANUAL: the kick screen as a punt (G.mode 'kickaim', G.ka.type 'ko' / 'koret', G.ka.pen = 1; a return starts with a tap, SNAP). The result's x is
   where the ball is next in MY yards: their ball at 100 - x after mine, mine at x after theirs; a return touchdown scores (theirs: 6 + their extra point, as after a
   pick six; mine: scoreTD). Kickoffs take no clock (secs 0). Unchanged: the onside choice (PIXEL's), after a safety (PIXEL's free kick from the 40), overtime (PIXEL's
   25), online, PIXEL games and packs before 30. A refused or broken kickoff is PIXEL's (the 25). */
const penKoOk=()=>{try{if(!penOn()||!G||G.ot||G.online||G.dfo||G.trn||G.clock<=0||(G.tut&&TUT.on))return false;const P=penPack();return!!(P&&P.check&&(+P.pack||0)>=30)}catch(e){return false}};
const PEN_KOEND={RETURN:'RETURNED',RETURN_OOB:'RETURNED OUT OF BOUNDS',RETURN_TD:'RETURNED FOR A TOUCHDOWN',TOUCHBACK:'TOUCHBACK',OOB:'OUT OF BOUNDS',SHORT:'SHORT OF THE 20'};
function penKoSu(t){const su=peSetup('pass');su.kick=t==='ko'?{type:'ko',wind:{c:G.wind?G.wind.c:0,a:windAl()}}:{type:'koret',wind:{c:G.wind?G.wind.c:0,a:windAl(true)},k:oppK()};su.spot.los=t==='ko'?35:65;su.spot.hash=0;return su}   /* v5.93 (#582): kicked from the kicker's own 35, in MY yards: 35 for mine, 65 for theirs. Before, the last play's spot went to the pack (my kickoff after a touchdown came from their goal line, theirs always from my 25) */
/* settle (AUTO: kickNow) or open the kick screen (MANUAL); false = PIXEL's */
function penKoGo(t,next){let su=null;try{su=penKoSu(t)}catch(e){PEN.fb=(PEN.fb|0)+1;PEN.why['ko setup: '+e.message]=1;return false}
 const P=penPack(),auto=kicksAuto()&&typeof P.kickNow==='function';
 if(auto&&typeof P.kickJob==='function'&&!window.__ENGINE){G.ka={type:t,pen:0,next};PEN.kj={job:P.kickJob(su),t,su,g:G};G.mode='banner';return true}   /* pack 63+ (#646): the kick is worked out in slices, penKoTick, so no frame waits for it */
 if(auto){let k=null;try{k=P.kickNow(su)}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:su,t:0};return false}
  if(!k||k.supported===false||!k.result){PEN.fb=(PEN.fb|0)+1;const w=k&&k.reason||'?';PEN.why[w]=(PEN.why[w]|0)+1;return false}
  try{PEN.p={film:k.film};penFilmKeep()}catch(e){quiet('penew:penKoGo',e)}PEN.p=null;G.ka={type:t,pen:0,next};
  if(t==='ko')penKoEnd(k.result);else penKoRetEnd(k.result);return true}
 let p=null,no='?';try{const r=penPlay(su);p=r.p||null;no=r.no||'?'}catch(e){no='pack error: '+e.message}
 if(!p){PEN.fb=(PEN.fb|0)+1;PEN.why[no]=(PEN.why[no]|0)+1;return false}
 G.ka={type:t,dist:0,wind:0,al:0,kd:'SAFE',rt:0,maxR:1,pen:1,next};G.mode='kickaim';ctrl.kaim=null;PEN.p=p;PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.sig='';PEN.hots=null;
 updCtl();return true}
/* one slice a frame (eng.js gameStep); at its end the same way on as kickNow above; refused or broken = PIXEL's */
function penKoTick(){const j=PEN.kj;if(!j||j.g!==G||G.mode!=='banner'||G.bn){PEN.kj=null;return}
 let k=null;try{if(!j.job.go(8))return;k=j.job.out}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:j.su,t:0}}PEN.kj=null;
 if(!k||k.supported===false||!k.result){PEN.fb=(PEN.fb|0)+1;const w=k&&k.reason||'?';PEN.why[w]=(PEN.why[w]|0)+1;penKickPixel();return}
 try{PEN.p={film:k.film};penFilmKeep()}catch(e){quiet('penew:penKoTick',e)}PEN.p=null;
 if(j.t==='ko')penKoEnd(k.result);else penKoRetEnd(k.result)}
/* MY kickoff: oppPossession(25) when a kickoff is due */
{const o0=oppPossession;PEN.ko0=o0;oppPossession=function(start){
 const open=G&&!G.pko&&!G.half&&G.clock===G.qLen*4&&G.ost&&G.ost.dr===0&&G.me===0&&G.op===0;
 const due=PEN.koDue||open;PEN.koDue=0;if(G)G.pko=1;
 if(!(due&&start===25&&penKoOk()))return o0.apply(this,arguments);
 G.rev=null;G.poss='opp';G.mode='banner';if(!penKoGo('ko',25))return o0.apply(this,arguments)}}
{const k0=kickDeep;kickDeep=function(){PEN.koDue=1;return k0.apply(this,arguments)}}
{const h0=secondHalf;secondHalf=function(){PEN.koDue=G&&G.first==='me'?1:0;PEN.od=null;return h0.apply(this,arguments)}}
/* THEIR kickoff to me (startMyDrive above sends it here) */
function penKoRet(x,m0){PEN.myDrive=m0;G.rev=null;G.ro=0;newSeries(25);formation();G.poss='me';G.mode='banner';
 if(!penKoGo('koret',25))return m0(x);
 if(G.ka&&G.ka.pen&&kicksAuto()&&!(G.tut&&TUT.on))PEN.acts.push({t:'SNAP'},{t:'AUTO'})}
/* the opening kick when I receive: PIXEL goes straight to the snap at the 25 */
{const p0=setPresnap;setPresnap=function(){if(G&&!G.pko&&G.first==='me'&&!G.half&&!G.ot&&G.clock===G.qLen*4&&G.me===0&&G.op===0&&G.ost&&G.ost.dr===0&&G.los===25&&G.down===1&&penKoOk()){G.pko=1;PEN.od=null;return startMyDrive(25)}if(G)G.pko=1;return p0.apply(this,arguments)}}
function penKoLine(r,mine){const e=PEN_KOEND[r.end]||'KICKOFF',ry=Math.round(+r.retYds||0);return'KICKOFF · '+e+(ry>0&&/^RETURN/.test(r.end||'')&&r.end!=='RETURN_TD'?' '+ry+' YDS':'')}
function penKoEnd(r){G.ka=null;ctrl.kaim=null;PEN.kick=r;G.mode='banner';engEmit('KICK',{type:'ko'});const x=clamp(Math.round(+r.x||0),0,100);
 if(r.td||x<=0){const xp=grn()<oppXp(),pts=xp?7:6;addSc('op',pts);engEmit('THEY_SCORE',{pts,how:'kickoff'});if(G.clock>0)gsWrite({k:'me',x:25});
  showBanner('KICKOFF RETURNED FOR A TOUCHDOWN','THEIR RETURNER WENT ALL THE WAY\n'+(xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED'),2.4,()=>{if(G.clock<=0){timeUp();return}PEN.od=null;startMyDrive(25)},'#ff6b6b');return}
 const st=clamp(100-x,1,99);gsWrite({k:'opp',x:st});
 PEN.sbo=penKoLine(r,1);PEN.ko0(st)}   /* v5.81 (#504): no banner of its own: the line rides in their OPPONENT DRIVE banner */
function penKoRetEnd(r){G.ka=null;ctrl.kaim=null;PEN.kick=r;G.mode='banner';engEmit('KICK',{type:'koret'});const x=clamp(Math.round(+r.x||0),0,100);
 if(r.td||x>=100){G.los=99;scoreTD();return}
 const n=clamp(x,1,99);gsWrite({k:'me',x:n});
 PEN.sbx={a:penKoLine(r,0),b:myBall(n)};PEN.myDrive(n)}   /* one banner: startMyDrive's own YOUR BALL banner carries the kickoff line */
{const b0=showBanner;showBanner=function(a,b){const x=PEN.sbx;if(x){PEN.sbx=null;if(a==='YOUR BALL'){const r=[].slice.call(arguments);r[0]=x.a;r[1]=x.b;r[2]=Math.max(+r[2]||0,1);return b0.apply(this,r)}}return b0.apply(this,arguments)}}

/* v5.80 (#485) A NEW GAME OR A RESUMED ONE STARTS CLEAN: league games come one after another in one session, so nothing of the last game's last play, kick or drive
   may carry over (PEN.p would still hold the last play's finished state at the first line-up). PEN.film (SEND LAST PLAY) and the counts (fb, why, nd) stay. */
function penFresh(){PEN.p=null;PEN.sig='';PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.h0=false;PEN.od=null;PEN.odS=null;PEN.koDue=0;PEN.sbx=null;PEN.kick=null;PEN.hots=null;PEN.last=null}
onGameStart('fresh',{before(){penFresh()}});
{const r0=gsResume;gsResume=function(){penFresh();return r0.apply(this,arguments)}}

/* v5.81 (#498) COACH TIPS ON STADIUM. PIXEL's pre-snap tell tip (tl.js tlTip, once a phone, CASUAL's firstTips) fires when PIXEL draws a WALK-UP: a linebacker or
   back who creeps up, sometimes as a bluff. STADIUM draws the pack's own line-up, so there is no walk-up and the tip never fired. On STADIUM it now fires at the line-up
   when the call is a REAL extra-rusher read (G.tl.k 'T' and real: the scheme sends 5+, and the pack plays that scheme), at PIXEL's own odds by level (tl.js tlPick);
   never on a bluff, since nothing on the field would show one. Its own once-a-phone key, so a player who learned the walk-up in PIXEL still gets STADIUM's read once.
   Words: TELL_TIP() (the text pack's), as PIXEL ("They're sending extra rushers! A quick throw or a screen works well."). It rides PIXEL's tip line (G.tipTxt + G.hotMsg); where it shows
   on STADIUM (the tips bar) = Build. PIXEL's other one-time tips (HOT, ROBBER, ROTATION) come from PIXEL's own play and defense, which STADIUM doesn't run. */
const PEN_TELLKEY='pixelPigskin.telltipS';
function penTellTip(){try{if(!penOn()||!G||G.poss!=='me'||G.pat)return;const T=G.tl;if(!T||T.k!=='T'||!T.real)return;
 if(!styShows('firstTips')||!tlTipFits()||lsGet(PEN_TELLKEY)==='1')return;lsSet(PEN_TELLKEY,'1');G.tipTxt=typeof TELL_TIP==='function'?TELL_TIP():TELL_TIP;G.hotMsg=performance.now()}catch(e){quiet('penew:penTellTip',e)}}
{const t0=tlTip;tlTip=function(){if(penOn())return;return t0.apply(this,arguments)}}   /* STADIUM: no PIXEL walk-up tip (a bluff's would be untrue) */
{const g0=gameStep;gameStep=function(){const r=g0.apply(this,arguments);try{const m=G&&G.mode;if(m==='presnap'&&PEN.tpm!=='presnap'){penTellTip();if(G.tlD)tlTip()}PEN.tpm=m}catch(e){quiet('penew:gameStep',e)}return r}}   /* when the line-up is ready to snap: the defense on the field is the one read */


/* v5.81 (#504) ONE BANNER FOR EVERY KICKOFF. PC engine timed the opening kick on v5.79 when I receive: COIN TOSS, then the toss's own YOUR BALL (0.9 s), then
   startMyDrive's YOUR BALL with the kickoff line: one banner too many (1.1 s). Now the toss's YOUR BALL banner starts the kickoff instead, so the one YOUR BALL banner
   that follows carries "KICKOFF · RETURNED 30 YDS". My own kickoff (after my score, the opening kick and the 2nd half when they receive) showed a 1 s line of its
   own before their drive; now that line goes at the top of their OPPONENT DRIVE banner, so a kickoff adds no banner anywhere (PIXEL shows none). */
{const b0=showBanner;showBanner=function(a,b,secs,fn){
 if(a==='YOUR BALL'&&fn===setPresnap&&G&&!G.pko&&G.first==='me'&&!G.half&&!G.ot&&G.clock===G.qLen*4&&G.me===0&&G.op===0&&G.ost&&G.ost.dr===0&&G.los===25&&penKoOk()){G.pko=1;PEN.od=null;return startMyDrive(25)}
 const o=PEN.sbo;if(o){PEN.sbo=null;if(a==='OPPONENT DRIVE'){const r=[].slice.call(arguments);r[1]=o+'\n'+(b||'');return b0.apply(this,r)}}
 return b0.apply(this,arguments)}}


/* v5.82 (#476 C 3, Gameplay) TRICK PLAYS IN THE PLAY CALL (STADIUM ARCADE with FUN). The pack lists its trick plays in PPNEW.list().tricks, in the phone's play form
   ({id, name, ds, p}: today the FLEA FLICKER). They are not in the playbook and are never saved in S.plays: a trick is called for ONE snap.
   penTricks() = the tricks that can be called now (STADIUM, my offense, not a 2-point try, not RANKED, ONLINE or DEFENSE ONLY), each {id, name, ds, p, trick}; [] otherwise.
   Whether the TRICK card shows at all is Build's (STYLE ARCADE, FUN on, TRICK PLAYS on: the pack refuses a trick without them).
   penTrickCall(id) calls it for this snap: callPlay() then returns it, so the call card, the routes on the field and the setup all see it (pe.js sends call.name and
   call.trick). Any other pick (cdSet), the next line-up (callInit) or a new game clears it. If the pack still refuses it, the snap falls back to PIXEL like any refused
   play, and PIXEL runs its routes as a plain pass. */
PEN.trk=null;
/* #806, #803 (owner, Dec 30: 'yes, follow your recs') RUNS ONLY GRIDIRON CAN BLOCK: COUNTER, TRAP (PPNEW.gap, pack 74+), SPLIT ZONE (PPNEW.split, pack 75+). They go the same way as a trick: called for ONE snap, not in the playbook,
   never saved in S.plays, so PIXEL, the quiz, the computer and old books never see them. PLAY CALL shows them at the end of RUNS. need = the pack's own flag; run.k = what PIXEL runs if the pack breaks (POWER, DIVE); h = where the pack's hole is. */
const PEN_RUNS=[{id:'counter',need:'gap',name:'COUNTER',ds:'Two linemen lead him: not vs 46 BEAR.',run:{k:'power',c:3,h:[1,-4.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-6.5,y:20,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
 {id:'trap',need:'gap',name:'TRAP',ds:'Let a lineman in, then hit him sideways.',run:{k:'dive',c:3,h:[1,-1.3]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
 {id:'szone',need:'split',name:'SPLIT ZONE',ds:'Tight end kicks out the far end: cut it back.',run:{k:'dive',c:3,h:[1,1.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]}];
function penRuns(){try{if(!penOn()||!G||G.poss!=='me'||G.pat||G.online||G.dfo||(typeof OL!=='undefined'&&OL.on))return[];const P=penPack();return P?PEN_RUNS.filter(t=>P[t.need]):[]}catch(e){return[]}}
function penTricks(){try{if(!penOn()||!G||G.poss!=='me'||G.pat||G.rk||G.online||G.dfo||(typeof OL!=='undefined'&&OL.on))return[];const P=penPack(),L=P&&typeof P.list==='function'?P.list():null;
 return((L&&L.tricks)||[]).filter(t=>t&&t.id&&Array.isArray(t.p)&&t.p.length===5).map(t=>({id:t.id,name:t.name,ds:t.ds||'',p:t.p.map(q=>Object.assign({},q)),trick:t.id}))}catch(e){return[]}}
function penTrickCall(id){const t=penTricks().concat(penRuns()).find(x=>x.id===id||x.name===id);if(!t)return false;PEN.trk=t;try{G.flip=false;if(G.mode==='presnap')formation()}catch(e){quiet('penew:penTrickCall',e)}return true}
{const c0=callPlay;callPlay=function(){if(PEN.trk&&penOn()&&G&&G.poss==='me'&&!G.pat){if(G.rn&&!PEN.trk.run)G.rn=null;return PEN.trk}return c0.apply(this,arguments)}}   /* a trick is a pass: no run hole left from the play before */
{const q0=peSetup;peSetup=function(type){if(PEN.trk&&penOn()&&G&&G.poss==='me'&&!G.pat){if(PEN.trk.run)type='run';else{G.rn=null;type='pass'}}return q0.apply(this,[type].concat([].slice.call(arguments,1)))}}   /* the snap's type comes from the play before it: a trick is always a pass */
{const i0=callInit;callInit=function(){PEN.trk=null;return i0.apply(this,arguments)}}
{const s0=cdSet;cdSet=function(){PEN.trk=null;return s0.apply(this,arguments)}}
{const f0=penFresh;penFresh=function(){PEN.trk=null;return f0.apply(this,arguments)}}

/* v5.82 (#530, #522, Gameplay) COACH ONLY: the computer's QB runs the plays you call (pack 41+). The pack plays it when the setup asks (pk.js sends QUICK PLAY's
   QB: COACH ONLY as setup.opts.coach; the play then has state.coach), but it waits for SNAP like any play. So on such a line-up the hand-off snaps by itself
   PEN_COACH_WAIT (1.25 s) after the men are set: time to read the look and CHECK; a CHECK, a new call or a flip re-sets the men and starts the wait again;
   the call sheet or a pause holds it; SNAP still snaps at once. Kicks, 4th-down choices and the two-point choice stay the player's (they are not coach plays). */
const PEN_COACH_WAIT=1.25;
function penCoachTick(dt){if(!penOn()||!G||G.mode!=='presnap'||G.poss!=='me'){PEN.cT=0;return}
 const st=PEN.p&&PEN.p.state;if(!st||!st.coach){PEN.cT=0;return}
 if((typeof PC!=='undefined'&&PC.on)||G.paused||G.pause)return;
 if(PEN.cSig!==PEN.sig){PEN.cSig=PEN.sig;PEN.cT=0}
 PEN.cT=(PEN.cT||0)+(+dt||0);if(PEN.cT>=PEN_COACH_WAIT){PEN.cT=0;PEN.cN=(PEN.cN|0)+1;snap(G.rn?'run':'pass')}}
{const g0=gameStep;gameStep=function(dt){const r=g0.apply(this,arguments);try{penCoachTick(dt)}catch(e){quiet('penew:gameStep',e)}return r}}

/* v5.84 (#542 item 3, Gameplay) THE HALFBACK PASS'S STATS (pack 42+, ARCADE with FUN and TRICK PLAYS): on that play the result says passer 'RB'. The team's passing (G.st: att, comp,
   pyd, ptd, ints) counts it as before, so team totals, drives and leagues don't change; what the back threw is ALSO kept in G.st.hb {key, att, comp, yd, td, ints}, the back's
   key as in G.pl (plKey). The QB's own line is G.st minus G.st.hb (penQbLine()); the back's is G.st.hb. A sack of the back counts as the team's sack, not an attempt. */
function penQbLine(){const s=G&&G.st;if(!s)return null;const h=s.hb||{att:0,comp:0,yd:0,td:0,ints:0};return{att:s.att-h.att,comp:s.comp-h.comp,yd:s.pyd-h.yd,td:s.ptd-h.td,ints:s.ints-h.ints}}
{const a0=applyPlay;applyPlay=function(r){
 if(!(r&&r.passer==='RB'&&r.type==='pass'&&G&&!G.pat&&penOn()))return a0.apply(this,arguments);
 const s=G.st,b={comp:s.comp,yd:s.pyd,td:s.ptd,ints:s.ints};
 const res=a0.apply(this,arguments);
 try{const n=S.names||{},h=s.hb||(s.hb={key:plKey({nm:n.rb,k:'RB'}),att:0,comp:0,yd:0,td:0,ints:0});
  if(r.kind!=='sack')h.att++;h.comp+=s.comp-b.comp;h.yd+=s.pyd-b.yd;h.td+=s.ptd-b.td;h.ints+=s.ints-b.ints;PEN.hbN=(PEN.hbN|0)+1}catch(e){quiet('penew:applyPlay',e)}
 return res}}

/* #850 (owner, Dec 30: 'have an actual distinct option. eg better against man. could have 4 to cycle through'; plan: claude/pixel-pigskin-motion-buttons-plan.md) GRIDIRON'S BUTTONS BEFORE THE SNAP, the rules only; the screen, the words' look and the buttons are Build's (#851).
     GPB.round()      -> [{ name, w, on }]: X's round, 4 plays at most, fixed on this down. w = 'Your call', 'Beats man', 'Beats zone', 'Run inside', 'Run outside'. [] = no round now
     GPB.next()       -> the next one is called (true = done)          GPB.canNext()
     GPB.lineup()     -> the same idea from its next formation (Y)      GPB.canLineup()   false: only one, the button is faint
     GPB.flip()       -> the play mirrored, at once (Y held)            GPB.flipped()
     GPB.motion()     -> motion on / off (LB)                           GPB.canMotion()   false: a run, nobody to send, or a pack without it     GPB.on()  it is on
   A pass called: his call, beats man, beats zone, a run. A run called: his run, the other kind of run, beats man, beats zone. Only plays that can be called now; an empty place is left out.
   MOTION: on by itself for GO_PLAYS; LB turns it off, or on for another play. Nothing here waits: the ball can be snapped while he runs. His bluff is as frequent as before (motBluffP). No game number (G.rs) is drawn.
   PIXEL, RANKED, DEFENSE ONLY and online never get here (penOn). The two lists, a LIST: plays whose own card says the same (vs man / vs zone, Cover 2 or 3) AND that gain more than the average pass there.
   Measured on Dec 31 on TEST 50 (pack 95's engine), level 5, all 71 passes, 9 defenses, a pick = -20, TWO WAYS, and a play must hold up in both: to the one man who is best on the play (1.6 and 2.1 s, 50 line-ups a pair),
   and to whoever has the most room (1.3, 1.8 and 2.1 s, 60 a pair). One way alone is wrong: WING FLAT and TIGHT L OVER were good the first way only. Measure again after a pack that changes coverage; MAN2, ZONE2: the spare ones. */
const GPB=(()=>{
 const MAN=['WING CROSS','TIGHT CROSSERS','STACK SWITCH','STACKS MESH','SWITCH'],ZONE=['Y-OVER','BUNCH L HILO','TWINS MILLS','HEAVY SHOT','CORNER POST'],MAN2=['2TE MESH','TWINS SWITCH'],ZONE2=['FOUR VERTS','DBL WING DEEP'],
  IN=['DIVE','INSIDE ZONE','TRAP','POWER'],OUT=['STRETCH','TOSS','COUNTER','JET SWEEP'];
 const GO_PLAYS=new Set();   /* v6.67 (#896, owner, Dec 30: 'forget about the ten. Take that out. It\'s not right.'): nobody goes in motion by himself; LB sends a man */
 let step=false;   /* our own call, not the player's */
 const pre=()=>penOn()&&G.mode==='presnap'&&G.poss==='me'&&!G.pat&&!G.fake;
 const now=()=>PE_CALL||callPlay()||G.cpt||null,cur=()=>{const p=now();return p?p.name:''};   /* PE_CALL: the next down's line-up, made while the banner still shows (penNextSetup) */
 const rnd=k=>dsHash(gameSeed()+':'+(G.goF|0)+':'+G.los+':'+G.down+':'+k);
 /* what can be called now: a play of his book, or a run only GRIDIRON has */
 const can=n=>{const i=S.plays.findIndex(p=>p&&p.name===n);if(i>=0)return sitOk(S.plays[i])&&penCallOk(S.plays[i])?{name:n,i}:null;const t=penRuns().find(t=>t.name===n);return t?{name:n,trk:t.id}:null};
 const draw=(L,L2,k,not)=>{for(const A of[L,L2||[]]){const o=A.filter(n=>!not.includes(n)).map(can).filter(Boolean);if(o.length)return o[rnd(k)%o.length]}return null};
 const kind=n=>IN.includes(n)?'in':OUT.includes(n)?'out':'';
 const make=()=>{const p=now(),n=cur(),not=[n];if(!p)return null;
  const you={name:n,w:'Your call',you:1,s:{cs:G.cs,ci:G.ci,s0:G.s0,call:S.call,callN:S.callN,trk:PEN.trk&&PEN.trk.id,flip:!!G.flip,cpt:G.cpt||null}},add=(x,w)=>{if(x){not.push(x.name);L.push(Object.assign(x,{w}))}},L=[you];
  const man=()=>add(draw(MAN,MAN2,'m',not),'Beats man'),zone=()=>add(draw(ZONE,ZONE2,'z',not),'Beats zone'),run=q=>{const x=draw(q==='in'?IN:OUT,null,'r',not)||draw(q==='in'?OUT:IN,null,'r',not);add(x,x&&kind(x.name)==='in'?'Run inside':'Run outside')};
  if(p.run){run(kind(n)==='out'||p.run.k==='draw'?'in':'out');man();zone()}
  else{man();zone();const tg=Math.min(G.fd,100)-G.los;run(tg<=2?'in':rnd('k')%2?'in':'out')}
  return{L,k:0}};
 const get=()=>{if(!pre())return null;if(!G.gpr)G.gpr=make();return G.gpr};
 const back=s=>{S.call=s.call;if(s.callN)S.callN=s.callN;else delete S.callN;G.cs=s.cs;G.ci=s.ci;G.s0=s.s0};   /* his own call as it was, a suggestion too */
 const call=x=>{const R=G.gpr;step=true;try{G.goOff=null;G.ckFlip=G.ckRun=G.ckHot=false;const tk=x.trk||x.you&&!x.moved&&x.s.trk;if(tk){PEN.trk=penRuns().concat(penTricks()).find(t=>t.id===tk)||null;G.flip=false;applyCall()}   /* not penTrickCall: that lines everybody up anew and the defense would pick again */
  else if(x.you&&!x.moved){PEN.trk=null;back(x.s);G.flip=x.s.flip;G.cpt=x.s.cpt;applyCall(1)}else{G.flip=false;cdSet(x.i);applyCall()}}finally{step=false;G.gpr=R}return true};
 const vers=()=>{if(!pre()||typeof trnVers!=='function')return[];try{return trnVers(cur()).filter(n=>n===cur()||can(n))}catch(e){quiet('penew:vers',e);return[]}};
 /* who runs: motWho's rule on the play itself (WR3 if somebody on his side is wider, else the tight end) */
 const who=()=>{if(G.mode==='live'&&G.goS)return G.goS.w;const p=now(),R=p&&p.p;if(!R)return-1;for(const i of[2,4]){const r=R[i];if(!r||r.t==='block'||r.t==='run')continue;const s=Math.sign(r.y-20)||1;if(R.some((o,j)=>j!==i&&j!==3&&Math.sign(o.y-20)===s&&Math.abs(o.y-20)>Math.abs(r.y-20)+.5))return i}return-1};
 const room=()=>{const P=penPack(),p=now();return(pre()||!!PE_CALL&&penOn()&&G.poss==='me'&&!G.pat&&!G.fake)&&!!P&&P.motion>=3&&!!p&&!p.run&&!PEN.trk&&!G.ckRun&&!G.mot&&who()>=0};
 const o={
  round(){const R=get();return R&&R.L.length>1?R.L.map((x,i)=>({name:x.name,w:x.w,on:i===R.k})):[]},
  canNext(){const R=get();return!!R&&R.L.length>1},
  next(){const R=get();if(!R||R.L.length<2)return false;penActed();R.k=(R.k+1)%R.L.length;return call(R.L[R.k])},
  canLineup:()=>vers().length>1,
  lineup(){const L=vers();if(L.length<2)return false;const n=L[(L.indexOf(cur())+1)%L.length],x=can(n),R=get();if(!x)return false;penActed();if(R){const y=R.L[R.k],own=y.you&&n===(y.own||(y.own=y.name));R.L[R.k]=Object.assign({},y,own?{name:n,moved:0}:{name:n,i:x.i,trk:x.trk,moved:1});return call(R.L[R.k])}return call(x)},
  flip(){if(!pre()||!ckCan())return false;ckDo('flip');return true},flipped:()=>!!(G&&G.flip),
  canMotion:()=>{try{return room()}catch(e){return false}},
  on(){try{if(G.mode==='live')return!!G.goS;return room()&&(G.goOff==null?GO_PLAYS.has(cur()):!G.goOff)}catch(e){return false}},
  motion(){if(!room())return false;penActed();G.goOff=o.on();G.goN=(G.goN|0)+1;return true},
  who,mo:()=>G.mode==='live'&&G.goS?G.goS.mo:({who:who()===4?'TE':'WR3',go:1,bluff:rnd('b'+(G.goN|0))%1000<motBluffP()*1000?1:0,key:(G.goN|0)*1000+[...cur()].reduce((h,c)=>(h*31+c.charCodeAt(0))%1000,7)}),   /* #850: the play is in the key: another motion play called on the same down sends its man too */
  /* KEEP (THE NEXT PLAY = the last call): what X or Y called was for this snap only */
  over(){const R=G&&G.gpr;if(R&&(R.k||R.L[0].moved)&&R.L[0].s&&!R.L[0].s.trk)back(R.L[0].s)},clear(){if(!step&&G){G.gpr=null;G.goOff=null}},plays:GO_PLAYS};
 return o})();
/* #853 (the owner, Dec 30) THE DEFENSE SHIFTS, sometimes, and only after HE did something on this down: a motion (also the play's own), X, Y, FLIP, CHECK's RUN and SWAP. The page only says so, setup.def.shift = {key}, one key per down, and goes on saying
   it on that down; the pack (PPNEW.shift 2; 1 = TEST 22, which can crash at the snap, #867: it gets nothing) decides if, when and whether it is real. Not in the quiz, not while PRACTICE's VARY is off, not on a try, a kick or a fake. */
function penActed(){if(G&&G.mode==='presnap'&&penOn())G.sft=G.goF|0}
function penShift(type){try{const P=penOn()&&penPack();if(!P||!(P.shift>=2)||!(G.goF>0)||G.poss!=='me'||G.pat||G.fake||G.mode==='kickaim'||dfQuiz()||!DEF_VAR.c2)return{};
 if(type!=='run'&&GPB.on())G.sft=G.goF|0;return G.sft===(G.goF|0)?{shift:{key:gameSeed()+':'+G.goF+':'+G.los+':'+G.down}}:{}}catch(e){quiet('penew:penShift',e);return{}}}
{const c0=ckDo;ckDo=function(k){if(ckCan()&&/^(flip|run|swap)$/.test(k))penActed();return c0.apply(this,arguments)}}
{const f0=formation;formation=function(){GPB.clear();if(G){G.goS=null;G.goF=(G.goF|0)+1;G.goN=(G.goN|0)+1}return f0.apply(this,arguments)}}
{const s0=snap;snap=function(){if(G&&G.mode==='presnap')G.goS=GPB.on()?{w:GPB.who(),mo:GPB.mo()}:null;return s0.apply(this,arguments)}}   /* the play the pack has lined up is the one that is snapped: the same setup */
{const c0=cdSet;cdSet=function(){GPB.clear();return c0.apply(this,arguments)}}
{const i0=callInit;callInit=function(){try{if(penOn()&&cdMode()==='KEEP')GPB.over()}catch(e){quiet('penew:callInit',e)}return i0.apply(this,arguments)}}
{const m0=motTap;motTap=function(o){if(!o&&GPB.canMotion())return GPB.motion();return m0.apply(this,arguments)}}   /* CHECK's MOTION, key M and PRACTICE: the same switch. The old jog, which holds the snap, stays for PIXEL, an older pack and the quiz */
