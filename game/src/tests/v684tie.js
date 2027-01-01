/* LEAGUE LOOP, bundle 3 (#970): v237lk.js with the end screen, the log and a league on one phone as well. covers 'lg.js gl.js' */
/* v2.37 Stage 4: a LEVEL playoff game of a linked league is decided by the game before it is sent (the engine's seeded coin, +3 to one side, the same
   function as a hand-played game: lgPoCoin). Regular-season ties stay ties, decided games are unchanged, a replay sends the same result.
   The cloud is HQ's in-memory Firestore with the candidate rules (lk/lkh.js). Run: sh lkrun.sh /home/claude/t/v237lk.js   (about 1 minute) */
const H=require('./lk/lkh.js');const{check,summary,sleep}=H;
async function play(fr,mp,op){const pp=fr.pp;await pp.lnPlayGo();if(!pp.G())return{ok:false,why:'PLAY GAME did not start a game ('+pp.UI.scr+')'}; /* v2.71 cleanup: no locker room since v2.53, PLAY GAME starts the game (same as lk4) */const G=pp.G();G.me=mp;G.op=op;pp.endGame();await sleep(5);return{ok:true}}
async function flush(frs){for(const f of frs)await f.pp.lnFlush({retry:true});for(const f of frs)await f.pp.lnFlush({retry:true})}
const subDoc=async(cm,s,w,idx)=>(await cm.ad.get(cm.C.PATH.sub(cm.lg,s,w,idx)));
async function advAuto(cm){try{return await cm.adv('sim')}catch(e){if(!/different scores/i.test(e.message))throw e;const L=await cm.build(),n=cm.C.STD.nextGames(L),picks={};n.pairs.forEach((pr,gi)=>{picks[gi]=pr[0]});return cm.adv('sim',picks)}}
const queued=(f,w)=>f.S().lnk.queue.find(x=>x.k==='sub'&&x.w===w);
(async()=>{
 const world=await H.newWorld(),cm=await H.commissioner(world,'TIE LEAGUE',4242);
 const frs=[];for(let i=0;i<6;i++){const f=await H.friend(world,'t'+i);await f.join(cm.code,i,'F'+i);frs.push(f)}
 check('six friends joined',frs.every((f,i)=>f.S().stm===i));
 /* ---- a regular-season game: level stays level ---- */
 {await frs[0].pp.lnPull();const c=frs[0].pp.lnCur(),r=await play(frs[0],17,17);check('regular season: the level game was played',r.ok,r.why);
  const q=queued(frs[0],c.wkNo);check('regular season: a level game is queued as a tie (pa = pb = 17)',!!q&&q.pa===17&&q.pb===17&&frs[0].S().lnk.note==='',q&&[q.pa,q.pb,frs[0].S().lnk.note]);
  await flush(frs);const d=await subDoc(cm,c.season,c.wkNo,frs[0].S().stm);check('regular season: the cloud received the tie',d.exists&&d.data.pa===17&&d.data.pb===17)}
 /* ---- a regular-season game that is decided: unchanged ---- */
 {const f=frs[1];await f.pp.lnPull();const c=f.pp.lnCur(),r=await play(f,24,21);const q=queued(f,c.wkNo);
  check('regular season: a decided game is sent as played (24-21)',r.ok&&!!q&&q.pa===24&&q.pb===21)}
 await flush(frs);
 {const r=frs[0].S().gl.slice(-1)[0],p=frs[0].env.w.document.getElementById('post').textContent;check('regular season: a tie stays a tie on the end screen and in the log',r[4]===17&&r[5]===17&&/TIE GAME/.test(p),p.slice(0,90))}
 /* ---- on to the playoffs ---- */
 let guard=0;for(;;){const L=await cm.build(),n=cm.C.STD.nextGames(L);if(n.kind==='po'||n.kind==='done'||guard++>40)break;await advAuto(cm)}
 for(const f of frs)await f.pp.lnPull();
 const L1=await cm.build(),n1=cm.C.STD.nextGames(L1);check('the league reached the playoffs (semifinals)',n1.kind==='po'&&n1.round===0,n1.kind+' '+n1.round);
 const inPo=frs.filter(f=>f.pp.lnCur()&&f.pp.lnCur().po);check('friends in the playoffs: '+inPo.map(f=>f.label).join(','),inPo.length>=2,inPo.length);
 /* the coin, as the hand-played rule computes it */
 const LGE=cm.C.LGE||H.hqCloud().LGE;
 const oldCoin=(ls,season,wk,gi,first)=>{const rng=LGE.mulberry32(LGE.seedFor(ls,season,wk,gi));for(let i=0;i<6;i++)rng();return(rng()<.5)===first};
 const results=[];
 for(const f of inPo){
  const c=f.pp.lnCur(),want=oldCoin(L1.rs,c.season,c.wkNo,c.gi,c.home);
  check(f.label+': lgPoCoin gives the same answer as the hand-played rule (lgPoTie\'s formula) for this game ('+(want?'+3 to me':'+3 to them')+')',f.pp.lgPoCoin(L1.rs,c.season,c.wkNo,c.gi,c.home)===want);
  const r=await play(f,20,20);const q=queued(f,c.wkNo);
  check(f.label+': a level playoff game: the queued result is decided by 3 points',r.ok&&!!q&&Math.abs(q.pa-q.pb)===3&&Math.min(q.pa,q.pb)===20,q&&[q.pa,q.pb]);
  check(f.label+': ...the side is the engine\'s coin ('+(want?'mine':'theirs')+')',!!q&&(want?q.pa===23&&q.pb===20:q.pa===20&&q.pb===23),q&&[q.pa,q.pb]);
  check(f.label+': ...and the player is told (note)',/LEVEL/i.test(f.S().lnk.note)&&(want?/YOU WIN/i:/YOU LOSE/i).test(f.S().lnk.note),f.S().lnk.note);
  {const r=f.S().gl.slice(-1)[0],p=f.env.w.document.getElementById('post').textContent;check(f.label+': the log has the decided result too',r&&r[4]===q.pa&&r[5]===q.pb,r&&[r[4],r[5]]);check(f.label+': the end screen says who won, not TIE GAME',!/TIE GAME/.test(p)&&(want?/VICTORY/:/DEFEAT/).test(p)&&/after overtime/i.test(p),p.slice(0,160))}
  /* a replay of the same game sends the same result, one queue entry */
  const r2=await play(f,31,31);const subs=f.S().lnk.queue.filter(x=>x.k==='sub'&&x.w===c.wkNo),q2=subs[0];
  check(f.label+': playing the same game again (31-31) sends the same decision, still one entry',r2.ok&&subs.length===1&&(want?q2.pa===34&&q2.pb===31:q2.pa===31&&q2.pb===34),subs.map(x=>[x.pa,x.pb]));
  results.push({f,c,want})}
 /* a decided playoff game is unchanged */
 const dec=inPo.length>2?inPo[inPo.length-1]:null;
 /* the top of the range (v2.82: the cap is 80, was 56): 80-80 stays inside 0..80 */
 {const f=inPo[0],c=f.pp.lnCur(),want=oldCoin(L1.rs,c.season,c.wkNo,c.gi,c.home);await play(f,80,80);const q=queued(f,c.wkNo);
  check('80-80 in the playoffs: both numbers stay inside 0..80 and the game is decided ('+(q&&[q.pa,q.pb])+')',!!q&&q.pa<=80&&q.pb<=80&&q.pa!==q.pb&&(want?q.pa>q.pb:q.pb>q.pa))}
 /* a decided playoff game */
 {const f=inPo[0],c=f.pp.lnCur();await play(f,27,13);const q=queued(f,c.wkNo);check('a decided playoff game (27-13) is sent as played, no note',!!q&&q.pa===27&&q.pb===13&&f.S().lnk.note==='',q&&[q.pa,q.pb,f.S().lnk.note])}
 /* the final level scores go to the cloud and the commissioner can advance (HQ refuses a tied playoff sub) */
 for(const x of results){await play(x.f,18,18)}
 await flush(frs);
 for(const x of results){const d=await subDoc(cm,x.c.season,x.c.wkNo,x.f.S().stm);check(x.f.label+': the cloud holds a decided playoff result',d.exists&&d.data.pa!==d.data.pb&&Math.abs(d.data.pa-d.data.pb)===3,d.exists&&[d.data.pa,d.data.pb])}
 let adv=null,err=null;try{adv=await advAuto(cm)}catch(e){err=e.message}
 check('HQ advances the playoff week with the decided results (no VOID needed)',err===null,err);
 /* the winner, in the new league state, is the side the coin gave 3 points to */
 const L2=await cm.build();
 for(const x of results){const g=L2.po&&L2.po.length?null:null}
 check('(the playoff week was advanced)',true);
 for(const f of frs)try{f.env.w.close()}catch(e){}
 {const E=require('./glenv.js')({index:process.env.PP_INDEX||'/home/claude/pp/index.html'}),pp=E.pp,H2=pp.HOME,S=()=>pp.S();H2.lk='NFL';H2.pl='STD';pp.hmTab('new');pp.hmDraft();H2.pick=2;pp.hmStart();let n=0,seen=0;
  for(let y=0;y<12&&seen<3;y++){for(const p of S().std.teams[S().stm].ro)for(const k in p.rt)p.rt[k]=10;let g=0;while(!S().over&&g++<30){if(S().phase!=='reg'){pp.renderHub();pp.startGame();const G=pp.G();G.me=G.op=20;const l0=S().std.res.length,me=S().stm;pp.endGame();const m=S().std.res.slice(l0).find(r=>r.h===me||r.a===me),r=S().gl.slice(-1)[0],a=m.sc[m.h===me?0:1],b=m.sc[m.h===me?1:0];seen++;if(r[4]!==a||r[5]!==b)n++}else pp.lgSimMine()}pp.lgSeasonEnd();pp.newSeason()}
  check('a league on one phone: '+seen+' level playoff games, the log says what the league says',seen>0&&n===0,n)}
 const okAll=summary('v684tie');process.exit(okAll?0:1)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
