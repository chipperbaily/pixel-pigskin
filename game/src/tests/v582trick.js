/* v5.82 (#476 C 3, Gameplay) THE FLEA FLICKER FROM THE PLAY CALL. Node only, about 1 min. node v582trick.js <built engine.js> <pack engine.js (34+)>
   The setup's opts are put on as pk.js sends them (style arcade, fun, funTrick).
   1 penTricks() lists the pack's trick plays on GRIDIRON (the FLEA FLICKER), and none in PIXEL, on a 2-point try or on their ball;
   2 penTrickCall('flea') makes callPlay() the trick for this snap: the setup goes out with call.name FLEA FLICKER, call.trick flea, type pass, and the pack plays it
     (state.trick, the pitch back);
   3 the next snap is the normal call again (one snap only);
   4 a game calling it every 4th snap reaches its final with no errors;
   5 with FUN off the pack refuses it, the snap falls back to PIXEL (its routes as a plain pass) and the game goes on. */
const fs=require('fs');const[,,PHONE,PACK]=process.argv;const P0=require(require('path').resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
if(!(P0.list&&P0.list().tricks&&P0.list().tricks.length)){console.log('SKIP: pack '+P0.pack+' has no trick plays');process.exit(0)}
const SRC=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__f={PEN,G:()=>G,tricks:()=>penTricks(),call:id=>penTrickCall(id),cp:()=>callPlay()};root.PPENGINE={');
const RI={WR1:0,WR2:1,WR3:2,RB:3,TE:4};
function thr(E,X,g){const st=X.PEN.p.state;let b=null,bd=-1;for(const r of st.players)if(r.side==='off'&&RI[r.role]!==undefined&&r.rtype&&r.rtype!=='BLOCK'){let d=99;for(const q of st.players)if(q.side==='def')d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));const sc=d+(r.x-st.los||0)*.05;if(sc>bd){bd=sc;b=r}}if(b)E.INP.throw(g.recs[RI[b.role]])}
function boot(eng,fun,seed){const log={su:[],res:[],ck:[]};const P=Object.create(P0);const op=su=>{if(su&&!su.kick)su.opts=Object.assign({},su.opts||{},{style:'arcade',fun:!!fun,funTrick:!!fun});return su};
 if(typeof P0.check==='function')P.check=function(su,o){const r=P0.check(op(su),o);if(su&&su.call&&su.call.trick&&r&&r.supported===false)log.ck.push({call:su.call,why:r.reason});return r};P.play=function(su,o){op(su);const p=P0.play(su,o);if(su&&!su.kick)log.su.push({call:su.call,type:su.type,ok:!!(p&&p.supported),why:p&&p.reason});return p};
 globalThis.PPNEW=P;const M=Object.create(Math);let s=seed;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};const errs=[];
 new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(e){errs.push(String(e&&e.message||e))}},g);const E=g.PPENGINE;E.newGame({eng:eng==='new'?'new':null});return{E,X:g.__f,M,log,errs}}
function play(B,every,maxN){const{E,X,M,log}=B;let n=0,snaps=0,pm=null,want=false,trickSnaps=[],sawTrick=0,after=[];
 while(E.G().mode!=='over'&&n++<(maxN||160000)){const G=E.G();
  if(G.mode==='presnap'&&pm!=='presnap'&&G.poss==='me'){snaps++;want=every&&snaps%every===0}
  if(G.mode==='presnap'&&G.poss==='me'&&want&&!G.pat&&!(X.PEN.trk)){B.calls=(B.calls|0)+1;if(X.call('flea'))B.callOk=(B.callOk|0)+1}
  if(G.mode==='live'&&pm==='presnap'&&G.poss==='me'){trickSnaps.push(!!X.PEN.trk);want=false}
  if(X.PEN.p&&X.PEN.p.state&&X.PEN.p.state.trick)sawTrick++;
  const nw=G.eng==='new'&&G.mode==='live'&&X.PEN.p&&!X.PEN.cl;if(nw){const st=X.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>2.4&&(!st.trick||st.trick.done))thr(E,X,G)}
  else E.bot(M.random);pm=G.mode;E.step(.033)}
 return{over:E.G().mode==='over',snaps,trickSnaps,sawTrick}}
/* 1 */
{const B=boot('new',true,11);let n=0;while(n++<3000&&!(B.E.G().mode==='presnap'&&B.E.G().poss==='me'))B.E.step(.033);const t=B.X.tricks();
 ok(t.length>=1&&t[0].name==='FLEA FLICKER'&&t[0].p.length===5,'1 GRIDIRON, my ball: penTricks() lists '+t.map(x=>x.name).join(', '));
 B.X.G().pat=true;ok(B.X.tricks().length===0,'1 none on a 2-point try');B.X.G().pat=false;B.X.G().poss='opp';ok(B.X.tricks().length===0,'1 none on their ball');B.X.G().poss='me';
 /* 2 and 3 */
 ok(B.X.call('flea')&&B.X.cp()&&B.X.cp().name==='FLEA FLICKER','2 penTrickCall: callPlay() is the FLEA FLICKER');
 const n0=B.log.su.length;let m=0;while(m++<4000&&B.E.G().mode!=='live'){if(B.E.G().mode==='presnap'&&!B.X.PEN.trk)B.X.call('flea');B.E.bot(B.M.random);B.E.step(.033)}   /* the bot may pick a play first: the trick is called again, as a player's tap would be the last word */
 const su=B.log.su[B.log.su.length-1];ok(!!su&&su.call.name==='FLEA FLICKER'&&su.call.trick==='flea'&&su.type==='pass'&&su.ok,'2 the setup: '+(su?su.call.name+', trick '+su.call.trick+', '+su.type+', pack '+(su.ok?'plays it':'refused: '+su.why):'none'));
 let tr=null;m=0;while(m++<600){const st=B.X.PEN.p&&B.X.PEN.p.state;if(st&&st.trick){tr=st.trick;if(st.trick.done)break}B.E.step(.033)}
 ok(!!tr&&tr.id==='flea','2 the pack plays the trick (state.trick '+(tr?tr.id+', phase '+tr.phase+(tr.done?', done':''):'none')+')');
 m=0;while(m++<6000&&!(B.E.G().mode==='presnap'&&B.E.G().poss==='me')){B.E.bot(B.M.random);B.E.step(.033)}
 ok(!B.X.PEN.trk&&(!B.X.cp()||B.X.cp().name!=='FLEA FLICKER'),'3 the next snap is the normal call ('+(B.X.cp()?B.X.cp().name:'RANDOM')+')')}
/* 4 */
{const B=boot('new',true,4444);const r=play(B,4);const t=B.log.su.filter(x=>x.call&&x.call.trick&&x.ok).length,refused=B.log.su.filter(x=>x.call&&x.call.trick&&!x.ok).length+B.log.ck.length;
 ok(r.over&&t>=3&&refused===0&&B.errs.length===0,'4 a GRIDIRON game calling it every 4th snap (the bot may pick over it): final '+r.over+', '+t+' flea flickers of '+r.snaps+' snaps, refused '+refused+', errors '+B.errs.length+' (calls '+B.calls+'/'+B.callOk+'; refused: '+[...new Set(B.log.ck.map(x=>x.why))].join(' | ')+')')}
/* 5 */
{const B=boot('new',false,77);const r=play(B,3);const ref=B.log.ck.concat(B.log.su.filter(x=>x.call&&x.call.trick&&!x.ok)),tr=ref.concat(B.log.su.filter(x=>x.call&&x.call.trick&&x.ok));
 ok(r.over&&tr.length>0&&ref.length===tr.length&&B.errs.length===0,'5 FUN off: the pack refuses all '+tr.length+' ('+(ref[0]&&ref[0].why||'-')+'), they fall back to PIXEL, final '+r.over+', errors '+B.errs.length)}
/* PIXEL */
{const B=boot('classic',true,5);let n=0;while(n++<3000&&!(B.E.G().mode==='presnap'&&B.E.G().poss==='me'))B.E.step(.033);ok(B.X.tricks().length===0&&!B.X.call('flea'),'1 PIXEL: no trick plays')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
