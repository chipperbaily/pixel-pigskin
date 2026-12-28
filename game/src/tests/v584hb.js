/* v5.84 (#542 item 3, Gameplay) THE HALFBACK PASS'S STATS. Node only, about 1 min. node v584hb.js <built engine.js> <pack engine.js (42+)>
   The setup's opts are put on as pk.js sends them (style arcade, fun, funTrick). A GRIDIRON game calls the HALFBACK PASS every 3rd snap:
   1 penTricks() lists it and the pack plays it (result passer 'RB');
   2 every pass the back threw is in G.st.hb (att = his plays that were not sacks; comp, yards, TD, INT = what the team's line gained on those plays), keyed as the back in G.pl;
   3 the team's line is unchanged in kind (G.st still holds every pass) and the QB's line, penQbLine() = G.st minus G.st.hb, is never below zero;
   4 a game with no halfback pass has no G.st.hb and penQbLine() equals G.st; the game reaches its final with no errors. */
const fs=require('fs');const[,,PHONE,PACK]=process.argv;const P0=require(require('path').resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
if(!(P0.list&&P0.list().tricks&&P0.list().tricks.some(t=>t.id==='hbpass'))){console.log('SKIP: pack '+P0.pack+' has no HALFBACK PASS (42+)');process.exit(0)}
const SRC=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__h={PEN,G:()=>G,S:()=>S,tricks:()=>penTricks(),call:id=>penTrickCall(id),qb:()=>penQbLine(),key:()=>plKey({nm:S.names.rb,k:"RB"})};root.PPENGINE={');
const RI={WR1:0,WR2:1,WR3:2,RB:3,TE:4};
function thr(E,X,g){const st=X.PEN.p.state;let b=null,bd=-1;for(const r of st.players)if(r.side==='off'&&RI[r.role]!==undefined&&r.rtype&&r.rtype!=='BLOCK'&&r.pos!=='QB'){let d=99;for(const q of st.players)if(q.side==='def')d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));const sc=d+(r.x-st.los||0)*.05;if(sc>bd){bd=sc;b=r}}if(b)E.INP.throw(g.recs[RI[b.role]])}
function boot(seed){const res=[];const P=Object.create(P0);const op=su=>{if(su&&!su.kick)su.opts=Object.assign({},su.opts||{},{style:'arcade',fun:true,funTrick:true});return su};
 if(P0.check)P.check=function(su,o){return P0.check(op(su),o)};P.play=function(su,o){op(su);return P0.play(su,o)};globalThis.PPNEW=P;
 const M=Object.create(Math);let s=seed;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};const errs=[];
 new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(e){errs.push(String(e&&e.message||e))}},g);const E=g.PPENGINE;E.newGame({eng:'new'});
 E.on('PLAY_RESULT',()=>{});return{E,X:g.__h,M,errs,res}}
function play(B,every){const{E,X,M}=B;let n=0,snaps=0,pm=null,want=false,hbPlays=[],cur=null;
 while(E.G().mode!=='over'&&n++<160000){const G=E.G();
  if(G.mode==='presnap'&&pm!=='presnap'&&G.poss==='me'){snaps++;want=every&&snaps%every===0}
  if(G.mode==='presnap'&&G.poss==='me'&&want&&!G.pat&&G.down<4&&!X.PEN.trk)X.call('hbpass');
  if(G.mode==='live'&&pm==='presnap'&&G.poss==='me'){want=false;cur=X.PEN.trk==='hbpass'||(X.PEN.trk&&X.PEN.trk.id==='hbpass')?{st0:JSON.parse(JSON.stringify(G.st))}:null}
  if(cur&&G.mode!=='live'&&pm==='live'){cur.st1=JSON.parse(JSON.stringify(G.st));hbPlays.push(cur);cur=null}
  const nw=G.eng==='new'&&G.mode==='live'&&X.PEN.p&&!X.PEN.cl;if(nw){const st=X.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>2.4&&(!st.trick||st.trick.done))thr(E,X,G)}
  else E.bot(M.random);pm=G.mode;E.step(.033)}
 return{over:E.G().mode==='over',snaps,hbPlays}}
/* 1 */
{const B=boot(11);let n=0;while(n++<3000&&!(B.E.G().mode==='presnap'&&B.E.G().poss==='me'))B.E.step(.033);const t=B.X.tricks().map(x=>x.id);
 ok(t.includes('hbpass'),'1 penTricks() lists '+t.join(', '))}
/* 2, 3 */
{let tot={att:0,comp:0,yd:0,n:0},games=0,errs=0,neg=0,keyOk=true,over=0;
 for(const seed of[21,22,23,24]){const B=boot(seed);const r=play(B,3);games++;if(r.over)over++;errs+=B.errs.length;const h=B.E.G().st.hb;if(h){tot.att+=h.att;tot.comp+=h.comp;tot.yd+=h.yd;tot.n+=B.X.PEN.hbN|0;if(h.key!==B.X.key())keyOk=false}
  const q=B.X.qb();if(q.att<0||q.comp<0||q.ints<0||q.td<0)neg++;
  const s=B.E.G().st;if(h&&(h.comp>s.comp||h.att>s.att))neg++}
 ok(tot.n>=4&&tot.att>=1&&keyOk,'2 the back\'s passes are kept: '+tot.n+' halfback passes in '+games+' games, G.st.hb '+tot.comp+'/'+tot.att+' for '+tot.yd+' yds, keyed as the back '+keyOk);
 ok(neg===0&&over===games&&errs===0,'3 the QB line (G.st minus G.st.hb) never below zero; '+over+' of '+games+' games reach the final; errors '+errs)}
/* 4 */
{const B=boot(31);const r=play(B,0);const s=B.E.G().st,q=B.X.qb();ok(r.over&&!s.hb&&q.att===s.att&&q.comp===s.comp&&q.yd===s.pyd,'4 no halfback pass: no G.st.hb, the QB line = the team line ('+q.comp+'/'+q.att+' '+q.yd+')')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
