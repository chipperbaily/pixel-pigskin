/* rpf.js v5.18 (#257, owner: 'would it be helpful to create something that would make replays so you could analyse them. like the 3d work and simulation engine work are doing'):
   ONE REPLAY FORMAT. Engine only: no drawing, no storage, no upload (the page decides when to record and where it goes). Off unless rpfStart() is called; nothing changes in a game while off.
   It reads the game, it never changes it: no random draws, no writes to G, S or ctrl.
   A REPLAY (rpfStart ... rpfStop returns it, plain JSON):
     {fmt:'pp-replay', v:1, app, id, src, t0 (ms), level, style, flip, plays:[PLAY...], ev:[game events between plays], end:{me, op, clock, over}}
   A PLAY:
     h: the header at the snap: n, down, togo, los, fd, clock, qLen, me, op, poss, play (the called play's name), run, pa, def {id, name, fam}, level, bq (BEHIND QB on), kneel,
        in0: the steering at the snap {dir, ptr, sv, aim, down} (an input left over from the last play shows here),
     who: the players in frame order [{id, side 'O'|'D', pos, route}], the same names the PC 3D page uses (id, side, pos);
     routes: {receiver id: [[x,y]...]} as drawn at the snap; a later route change is an event ROUTE {id, path};
     f: frames every RPF.dt (0.1 s of play time): [t, [x,y]*players (in tenths of a yard, ints), ball [x,y,z (tenths), holder index or -1, state 0 held / 1 air / 2 carried / 3 loose],
        steer [dir, ptr?sv*10:null, aim 0/1, down 0/1], cam (BEHIND QB only: 1 = the QB is on the screen, 0 = off, null = not known)];
     ev: the engine's events with their play time [t, NAME, data] (SNAP, THROW with aim / ring / land / scatter, CATCH, INCOMPLETE, TACKLE, SACK, INT, TOUCHDOWN, PLAY_END, ...),
        n3 = the PC 3D page's name where it has one (INT -> INTERCEPTION, an out-of-bounds incomplete -> OUT_OF_BOUNDS, TACKLE / SACK -> WHISTLE);
     inp: the player's inputs as they reach the engine (INP): [t, kind, args] (snap, throw (a spot, or a receiver's index), juke, bullet, keep, fake, gap, call, kick, timeout, motion, qbMove (when it changes), qbJuke);
     end: {kind, gain, x, why, clock, me, op, t} when the play is over.
   About 10-30 KB a play as JSON, and it gzips well. D:\PigskinBots\replay\analyze.js reads it. */
const RPF_V=1,RPF={on:false,g:null,p:null,nt:0,dt:.1,max:400,last:null,mv:null,pin:null};
const rpq=v=>Math.round((+v||0)*10);   /* tenths of a yard */
const rpr=v=>Math.round((+v||0)*100)/100;
function rpfStyle(){try{return localStorage.getItem('pixelPigskin.style')||null}catch(e){return null}}
function rpfStart(o){o=o||{};RPF.on=true;RPF.p=null;RPF.last=null;RPF.mv=null;
 RPF.g={fmt:'pp-replay',v:RPF_V,app:typeof APP_VERSION!=='undefined'?APP_VERSION:'?',id:(S&&S.id?S.id:'x')+'-'+Date.now().toString(36),src:o.src||'phone',t0:Date.now(),
  level:typeof DIFF==='function'&&S?DIFF():null,style:rpfStyle(),flip:typeof FLIP!=='undefined'?!!FLIP:null,plays:[],ev:[],end:null};return RPF.g}
function rpfStop(){if(!RPF.g)return null;rpfClose();const g=RPF.g;try{g.end={me:G?G.me:null,op:G?G.op:null,clock:G?rpr(G.clock):null,over:!!(G&&G.mode==='over')}}catch(e){quiet('rpf:rpfStop',e)}RPF.on=false;RPF.g=null;RPF.p=null;return g}
function rpfNow(){return RPF.g}
/* v5.25 (Build, #289 4): h.play names what ran: a RUN tap on a called pass reads 'RUN (from TE SEAM)'; h.called keeps the called play */
/* the players in a fixed order: QB, the five receivers, the line, the eleven defenders */
function rpfWho(){const L=[];if(!G)return L;if(G.qb)L.push([G.qb,'QB','O','QB']);
 (G.recs||[]).forEach((r,i)=>L.push([r,(r.k||'R')+(r.n||i+1),'O',r.k||'R']));(G.ol||[]).forEach((o,i)=>L.push([o,'OL'+(i+1),'O','OL']));(G.defs||[]).forEach((d,i)=>L.push([d,'D'+(i+1)+(d.k?'-'+d.k:''),'D',d.k||'D']));return L}
function rpfSteer(){const c=typeof ctrl!=='undefined'?ctrl:{};return{dir:c.dir||0,ptr:c.ptr?1:0,sv:c.ptr?rpr(c.sv||0):0,aim:c.aim?1:0,down:c.down?1:0}}
function rpfOpen(){const p=G.play;rpfClose();if(!RPF.g)return;if(RPF.g.plays.length>=RPF.max)return;
 const L=rpfWho(),cp=typeof REC_CP!=='undefined'&&REC_CP?REC_CP:null,routes={};
 L.forEach(([o,id,side])=>{if(side==='O'&&o.path&&o.route&&o.route!=='block')routes[id]=o.path.map(a=>[rpr(a.x),rpr(a.y)])});
 RPF.p={ref:p,who:L,paths:L.map(([o])=>o.path),play:{h:{n:RPF.g.plays.length+1,down:G.down,togo:rpr(Math.min(G.fd,100)-G.los),los:rpr(G.los),fd:rpr(G.fd),clock:rpr(G.clock),qLen:G.qLen,me:G.me,op:G.op,poss:G.poss||'me',
   play:cp&&(p.type==='run')===!!cp.run?cp.name:(p.type==='run'?'RUN':'PASS')+(cp?' (from '+cp.name+')':''),called:cp?cp.name:null,run:p.type==='run'?1:0,pa:p.pa?1:0,def:G.def?{id:G.def.id,name:G.def.name||null,fam:G.def.fam||null}:null,level:typeof DIFF==='function'?DIFF():null,
   bq:typeof bqOn==='function'&&bqOn()?1:0,kneel:p.kneel?1:0,pat:G.pat?1:0,ot:G.ot?1:0,in0:rpfSteer()},
  who:L.map(([o,id,side,pos])=>({id,side,pos,route:o.route||null})),routes,f:[],ev:[],inp:[],end:null}};
 if(RPF.pin){RPF.p.play.inp.push(RPF.pin);RPF.pin=null}RPF.nt=0;RPF.g.plays.push(RPF.p.play)}
function rpfClose(){const P=RPF.p;if(!P)return;if(!P.play.end)P.play.end={t:rpr(P.ref.t),kind:P.ref.endKind||null,why:P.ref.why||null,clock:G?rpr(G.clock):null,me:G?G.me:null,op:G?G.op:null};RPF.p=null}
/* is the QB on the screen in BEHIND QB? (page only: bq.js's projection; the engine has none) */
function rpfCam(){try{if(typeof bqOn!=='function'||!bqOn()||typeof bqP!=='function'||typeof bqLat!=='function'||!G.qb)return null;const s=bqP(G.qb.x,bqLat(G.qb.y),.5);if(!s)return 0;
 const w=typeof W!=='undefined'?W:640,h=typeof H!=='undefined'?H:360;return s.x>=0&&s.x<=w&&s.y>=0&&s.y<=h?1:0}catch(e){return null}}
function rpfFrame(){const P=RPF.p,p=P.ref,pos=[];P.who.forEach(([o])=>{pos.push(rpq(o.x),rpq(o.y))});
 let b;if(p.ball)b=[rpq(p.ball.x),rpq(p.ball.y),rpq(p.ball.z),-1,1];
 else{const c=p.runner||(p.phase==='back'||p.phase==='pre'?G.qb:null),i=c?P.who.findIndex(w=>w[0]===c):-1;b=c?[rpq(c.x),rpq(c.y),0,i,p.runner?2:0]:[0,0,0,-1,3]}
 const s=rpfSteer();P.play.f.push([rpr(p.t),pos,b,[s.dir,s.ptr?Math.round(s.sv*10):null,s.aim,s.down],P.play.h.bq?rpfCam():null]);
 /* a route changed after the snap (hot route, sight adjust, the scramble drill): note the new path once */
 P.who.forEach(([o,id,side],i)=>{if(side==='O'&&o.path&&o.path!==P.paths[i]){P.paths[i]=o.path;P.play.ev.push([rpr(p.t),'ROUTE',{id,drill:o.drill?1:0,path:o.path.map(a=>[rpr(a.x),rpr(a.y)])}])}})}
/* after every gameStep: frames for the live play, and the play's end */
function rpfTick(){if(!RPF.on||!RPF.g||!G)return;const p=G.play;
 if(G.mode==='live'&&p){if(!RPF.p||RPF.p.ref!==p)rpfOpen();if(RPF.p&&p.t>=RPF.nt-1e-6){rpfFrame();RPF.nt=Math.max(RPF.nt+RPF.dt,p.t)}}
 else if(RPF.p){rpfFrame();rpfClose()}}
const RPF_N3={INT:'INTERCEPTION',TACKLE:'WHISTLE',SACK:'WHISTLE',THROW:'THROW',CATCH:'CATCH'};
function rpfData(d){if(!d||typeof d!=='object')return d==null?null:d;const o={};for(const k in d){const v=d[k];if(typeof v==='number')o[k]=rpr(v);else if(typeof v==='string'||typeof v==='boolean')o[k]=v}return o}
function rpfEv(ev,d){if(!RPF.on||!RPF.g)return;
 if(ev==='SNAP'&&G&&G.play&&(!RPF.p||RPF.p.ref!==G.play))rpfOpen();
 const P=RPF.p&&G&&G.play===RPF.p.ref?RPF.p:null,t=P?rpr(P.ref.t):null,o=rpfData(d);
 if(ev==='THROW'&&P){const p=P.ref,a=RPF.last;o.land={x:rpr(p.land.x),y:rpr(p.land.y)};o.sg=rpr(p.sg||0);o.away=p.away?1:0;o.qb={x:rpr(G.qb.x),y:rpr(G.qb.y)};
  if(a&&a.p===p&&a.spot){o.aim={x:rpr(a.x),y:rpr(a.y)};o.ring=a.ring}else if(a&&a.p===p&&a.r!=null)o.to=a.r;if(!o.ring&&p.aw)o.ring={x:rpr(p.aw.x),y:rpr(p.aw.y),away:p.aw.away?1:0};   /* a bot's or a receiver tap's throw: the spot the one aim rule chose */o.it=p.it?(P.who.find(w=>w[0]===p.it)||[])[1]||null:null}
 if(ev==='CATCH'&&P&&d){let bw=null,bd=1e9;for(const w of P.who){if(w[2]!=='O')continue;const dd=Math.hypot(w[0].x-d.x,w[0].y-d.y);if(dd<bd){bd=dd;bw=w}}o.who=bw?bw[1]:null}   /* the catcher (CATCH comes before p.runner is set) */
 if(ev==='PLAY_END'&&P){P.ref.endKind=d&&d.kind||null;P.play.end={t,kind:o.kind||null,gain:o.gain,x:o.x,why:P.ref.why||null,clock:rpr(G.clock),me:G.me,op:G.op}}
 let n3=RPF_N3[ev]||null;if(ev==='INCOMPLETE'&&P&&(P.ref.why==='OUT OF BOUNDS'||P.ref.why==='THROWN AWAY'))n3='OUT_OF_BOUNDS';
 const row=[t,ev,o];if(n3&&n3!==ev)row.push(n3);(P?P.play.ev:RPF.g.ev).push(P?row:[rpr(G?G.clock:0),ev,o])}
function rpfInp(k,args){if(!RPF.on||!RPF.g||!G)return;const p=G.play,P=RPF.p&&p===RPF.p.ref?RPF.p:null;
 if(k==='throw'&&p){const a0=args[0];if(typeof a0==='number'){let ring=null;try{const t=aimPoint(a0,args[1]);ring={x:rpr(t.x),y:rpr(t.y),away:t.away?1:0}}catch(e){quiet('rpf:rpfInp',e)}RPF.last={p,spot:1,x:a0,y:args[1],ring}}
  else RPF.last={p,r:G.recs?G.recs.indexOf(a0):-1}}
 if(k==='qbMove'){const key=args.map(rpr).join(',');if(key===RPF.mv)return;RPF.mv=key}
 const a=args.map(v=>typeof v==='number'?rpr(v):typeof v==='string'||typeof v==='boolean'?v:v&&G.recs&&G.recs.indexOf(v)>=0?'R'+G.recs.indexOf(v):null);
 const row=[P?rpr(p.t):null,k,a];if(P)P.play.inp.push(row);else if((k==='snap'||k==='snapTo')&&G.mode==='presnap')RPF.pin=[0,k,a];   /* the snap input: it belongs to the play it starts */
 else RPF.g.ev.push([rpr(G.clock),'INPUT',{k,a,mode:G.mode}])}
/* the hooks: every engine event, every input and every step pass through here first (off: one flag test each) */
{const e0=engEmit;engEmit=function(ev,d){if(RPF.on){try{rpfEv(ev,d)}catch(e){quiet('rpf:engEmit',e)}}return e0(ev,d)}}
{const g0=gameStep;gameStep=function(dt){g0(dt);if(RPF.on){try{rpfTick()}catch(e){quiet('rpf:gameStep',e)}}}}
for(const k of ['snap','snapTo','throw','juke','bullet','keep','fake','gap','gapStep','call','kick','timeout','motion','qbMove','qbJuke']){const f=INP[k];if(typeof f!=='function')continue;
 INP[k]=function(...a){if(RPF.on){try{rpfInp(k,a)}catch(e){quiet('rpf:k',e)}}return f.apply(this,a)}}
try{if(typeof window!=='undefined'&&typeof queueMicrotask==='function')queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RPF,rpfStart,rpfStop,rpfNow})}catch(e){quiet('rpf:start',e)}})}catch(e){quiet('rpf:start',e)}   /* the page (Build: RECORD NEXT GAME) and the tests */
