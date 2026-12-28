/* v5.80 (#485, Gameplay) GRIDIRON IN A LEAGUE GAME. Node only, about 2 min.
   node v580lg.js <built engine.js> <pack engine.js>
   Plays league games (startGame with no EXH, the league's own schedule) by bots, on PIXEL and on GRIDIRON (G.eng 'new', as Build sets it):
   1 a league game on GRIDIRON runs through the pack, reaches a final and records it (afterGameRecord: the week moves on), with a league FINAL (exh false);
   2 the setup carries MY LEAGUE TEAM: setup.teams.roster = S.ro, teams.me = S.r, teams.names = S.names, and the opponent is the league's;
   3 two league games in a row in one session: the second starts clean (no play, kick or drive left over) and runs through the pack;
   4 a tied game goes to overtime and ends (playoff phase: the league's tie rule decides it);
   5 a resumed game before their kickoff plays the kickoff (pack 30+), and one before a snap resumes at the same spot;
   6 PIXEL league games never call the pack;
   7 GRIDIRON against PIXEL over the same number of league games: points, yards and sacks side by side (a NOTE, no pass mark). */
const fs=require('fs'),path=require('path');const[,,PHONE,PACK]=process.argv;const P0=require(path.resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const mem={};globalThis.localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]},key:i=>Object.keys(mem)[i]||null,get length(){return Object.keys(mem).length},clear(){for(const k in mem)delete mem[k]}};
/* engine.js alone has no lg.js / cl.js / bx.js (they live in index.html): stand-ins for what endGame calls, so a league game can finish here. Booking the result in the league
   (standings, credits, box score) is the game's code and is not what this test checks; Build's season by bots does. */
Object.assign(globalThis,{lgPoTie:(a,b)=>a===b?{me:true}:null,crGame:()=>({cr:0}),glList:()=>[],glAdd(){},sqNote(){},bxAdd(){},bxBuild:()=>null,crWhy:()=>null,sqKick(){},awPog:()=>null,awNoteGame(){},lgUni:()=>null});
const SRC=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__lg={PEN,G:()=>G,S:()=>S,nf:()=>{newFranchise("LEAGUE",0);S.dcall="KEEP"},start:eng=>{EXH=null;startGame();if(eng)G.eng=eng;return G},gsw:p=>gsWrite(p),gsr:()=>gsResume(),gsHas:()=>!!lsGet(GSK+S.id),setG:f=>f(G,S)};root.PPENGINE={');
function boot(seed){for(const k in mem)delete mem[k];const kp={n:0,su:[]};const P=Object.create(P0);P.play=function(su,o){const p=P0.play(su,o);if(p&&p.supported){kp.n++;if(kp.su.length<3)kp.su.push(su)}return p};globalThis.PPNEW=P;
 const M=Object.create(Math);let s=seed;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};const errs=[];
 new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(e){errs.push(String(e&&e.message||e))}},g);const L=g.__lg,E=g.PPENGINE;const fin=[];E.on('FINAL',d=>fin.push(d));L.nf();return{L,E,M,kp,errs,fin}}
const RI={WR1:0,WR2:1,WR3:2,RB:3,TE:4};
function thr(E,X,g){const st=X.PEN.p.state;let b=null,bd=-1;for(const r of st.players)if(r.side==='off'&&RI[r.role]!==undefined&&r.rtype&&r.rtype!=='BLOCK'){let d=99;for(const q of st.players)if(q.side==='def')d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));const sc=d+(r.x-st.los||0)*.05;if(sc>bd){bd=sc;b=r}}if(b)E.INP.throw(g.recs[RI[b.role]])}   /* pe-new's QB */
function play(B,until){const{E,M,L}=B;const X=L;let n=0,pm=null;while(E.G().mode!=='over'&&n++<160000){const g=E.G();if(until&&until(g))return'stop';
  const nw=g.eng==='new'&&g.mode==='live'&&X.PEN.p&&!X.PEN.cl;if(nw){const st=X.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>1.6)thr(E,X,g)}
  if(g.eng==='new'&&g.mode==='live'&&pm==='presnap')B.snaps=(B.snaps|0)+1;pm=g.mode;if(!nw)E.bot(M.random);E.step(.033)}return E.G().mode==='over'?'over':'stuck'}
const box=G=>({pts:G.me,opp:G.op,yd:(G.st.pyd|0)+(G.st.ryd|0),sk:G.st.sacks|0,att:G.st.att|0});
const tot={new:[],classic:[]};
/* 1, 2, 3, 6, 7 */
for(const eng of['new','classic']){const tag=eng==='new'?'GRIDIRON':'PIXEL';
 for(let k=0;k<4;k++){const B=boot(4001+k*7919+(eng==='new'?0:1));const{L}=B;const S=L.S(),w0=S.week|0,gl0=JSON.stringify(S.log||S.gl||'').length;
  for(let gN=0;gN<3;gN++){const n0=B.kp.n,s0=B.snaps|0;L.start(eng==='new'?'new':null);const G=L.G();
   if(gN>0&&eng==='new')ok(!(L.PEN.p&&L.PEN.p.state&&L.PEN.p.state.phase==='done')&&!G.ka&&!L.PEN.od&&!L.PEN.koDue&&!L.PEN.sbx,tag+' 3 league game '+(gN+1)+' in one session starts clean (no play, kick or drive left over)');
   const r=play(B);const Gd=L.G();const plays=B.kp.n-n0,snaps=(B.snaps|0)-s0;
   if(eng==='new'){ok(r==='over'&&snaps>20&&plays>=snaps,tag+' 1 league game '+(k+1)+'.'+(gN+1)+' reaches a final, every snap through the pack ('+r+', '+snaps+' snaps, '+plays+' pack plays with kicks, '+Gd.me+'-'+Gd.op+' vs '+Gd.opp.name+')');}
   else ok(r==='over'&&plays===0,tag+' 6 league game '+(k+1)+'.'+(gN+1)+' never calls the pack ('+plays+')');
   const f=B.fin[B.fin.length-1];ok(!!f&&f.exh===false,tag+' 1 the FINAL is a league game\'s (exh: false)');
   tot[eng].push(box(Gd))}
  ok((L.S().week|0)>=w0+3||(L.S().phase!=='reg'),tag+' 1 the league moved on 3 weeks ('+w0+' to '+L.S().week+')');
  ok(B.errs.length===0,tag+' no errors in the console ('+B.errs.slice(0,2).join(' | ')+')');
  if(eng==='new'){const su=B.kp.su[0],S2=L.S();ok(!!su&&JSON.stringify(su.teams.roster)===JSON.stringify(S2.ro)&&JSON.stringify(su.teams.me)===JSON.stringify(S2.r)&&JSON.stringify(su.teams.names||null)===JSON.stringify(S2.names||null),tag+' 2 the setup carries my league team (roster, ratings, names)');
   ok(!!su&&!!su.teams.them&&su.teams.them.name&&su.teams.them.name!=='OPPONENT',tag+' 2 the opponent is the league\'s ('+(su&&su.teams.them.name)+')')}}}
/* 4 overtime in a playoff game: the score is made level at each snap in the last 40 s, until a game reaches overtime (a few seeds) */
{let done=null;for(let t=0;t<6&&!done;t++){const B=boot(777+t*31);const{L}=B;L.setG((G,S)=>{S.phase='playoff';S.po=S.po||[S.sched[0]];S.round=0});L.start('new');let otSeen=false,otPlays=0,n0=0;
 const r=play(B,G=>{if(G.half&&!G.ot&&G.clock<=40&&G.mode==='presnap')G.op=G.me;if(G.ot&&!otSeen){otSeen=true;n0=B.kp.n}return false});if(otSeen){otPlays=B.kp.n-n0;done={r,G:L.G(),otPlays,errs:B.errs.length}}}
 ok(!!done&&done.r==='over','GRIDIRON 4 a playoff game tied after regulation goes to overtime and ends ('+(done?done.r+', '+done.G.me+'-'+done.G.op+', '+done.otPlays+' pack plays in overtime':'no overtime reached')+')');
 ok(!!done&&done.errs===0,'GRIDIRON 4 no errors')}
/* 5 resume before their kickoff, and before a snap */
if((+P0.pack||0)>=30){const B=boot(999);const{L}=B;L.start('new');
 let r=play(B,G=>G.mode==='presnap'&&G.poss==='me'&&G.clock<G.qLen*3);r=r==='stop'?'saved at '+L.G().los:r;const G=L.G();const at=G.los,dn=G.down;L.gsw(null);
 ok(L.gsHas()&&r!=='over','GRIDIRON 5 the game was saved at a snap ('+r+')');
 const k0=L.PEN.kick;L.gsr();const G2=L.G();let n=0;while(G2.mode!=='presnap'&&n++<400){B.E.step(.033)}
 ok(L.G().los===at&&L.G().down===dn&&L.G().eng==='new','GRIDIRON 5 a resumed game before a snap comes back at the same spot on GRIDIRON ('+L.G().los+' / '+at+')');
 L.setG(G=>{G.mode='banner'});L.gsw({k:'me',x:25});L.gsr();n=0;let kk=null;while(n++<4000){const K=L.PEN.kick;if(K&&K!==k0&&(K.kind==='koret')){kk=K;break}if(L.G().mode==='presnap'&&n>50)break;B.E.bot(B.M.random);B.E.step(.033)}
 ok(!!kk,'GRIDIRON 5 a resumed game before their kickoff plays the kickoff ('+(kk?kk.end+' to '+Math.round(kk.x):'none')+')');
 const r2=play(B);ok(r2==='over','GRIDIRON 5 the resumed game reaches a final ('+r2+')')}
else console.log('     SKIP 5 (pack before 30 has no kickoffs)');
/* 7 */
const av=(a,f)=>(a.reduce((s,x)=>s+f(x),0)/a.length).toFixed(1);
for(const e of['new','classic'])console.log('     NOTE '+(e==='new'?'GRIDIRON':'PIXEL  ')+' league games '+tot[e].length+': my points '+av(tot[e],x=>x.pts)+', theirs '+av(tot[e],x=>x.opp)+', my yards '+av(tot[e],x=>x.yd)+', sacks '+av(tot[e],x=>x.sk)+', passes '+av(tot[e],x=>x.att));
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
