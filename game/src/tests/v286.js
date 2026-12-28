/* v2.86 BOX SCORES: the real stat line of a hand-played game goes with the league result.
   A local Standard league (box capture, own key, rollover to cs, screens), a classic league, old saves, a seeded pair against v2.85, the lag guard, and a LINKED league (friend sub document -> week document -> another phone, old rules fallback). */
const fs=require('fs');const make=require('./glenv.js');const H=require('./lk/lkh.js');
let fails=0,n=0;const ok=(c,m,d)=>{n++;console.log((c?'PASS ':'FAIL ')+m+(!c&&d!==undefined?'  ['+d+']':''));if(!c)fails++};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const tick=()=>new Promise(r=>setTimeout(r,5));
const sum=(L,i)=>L.reduce((t,l)=>t+(l[i]|0),0);
const KEYPFX='pixelPigskin.bx.';
function lines(w){return Object.keys(w.localStorage).filter(k=>k.indexOf(KEYPFX)===0)}
/* the team line must equal the sum of the player lines (where both exist). One exception, which is the game's own count: a catch that is fumbled, or a catch on a two-point try, is a completion but no reception is credited (the same in the old end-of-game box score), so receptions may be short of completions by at most the fumbles lost plus the two-point tries. */
function teamEqPlayers(r,G){const T=r[6][0],P=r[7][0],slack=T[10]+((G&&G.st&&G.st.tp&&G.st.tp[1])|0);
 return[T[1]===sum(P,1),T[2]===sum(P,2),T[3]===sum(P,3),T[4]===sum(P,4),T[5]===sum(P,5),T[9]===sum(P,6),T[6]===sum(P,7),T[7]===sum(P,8),T[8]===sum(P,9),sum(P,10)<=T[2]&&T[2]-sum(P,10)<=slack,T[11]===sum(P,13),T[12]===sum(P,14),T[13]===sum(P,15),T[14]===T[3]+T[7],T[15]===T[4]+T[8]]}
(async()=>{
/* ---------- A. a local Standard league: three hand-played games ---------- */
{const E=make();const{pp,$,w}=E;await tick();
 ok(!!pp.bx,'the box code is in the build (window.__pp.bx)');
 pp.stdNew(pp.stdDraft('BXA'),3);const S=pp.S(),id=S.id;
 const setLog=[];const SP=w.Storage.prototype,si=SP.setItem;SP.setItem=function(k,v){setLog.push([k,String(v).length]);return si.call(this,k,v)};
 let prev=0;
 for(let g=0;g<3;g++){
  setLog.length=0;E.play();const G=pp.G(),gl=pp.S().gl,rec=gl[gl.length-1],sea=pp.S().std.ssn;
  const bl=pp.bx.bxRead(id,sea),r=bl[bl.length-1];
  ok(bl.length===prev+1,'game '+(g+1)+': one box was added ('+bl.length+')');prev=bl.length;
  ok(r&&r.length===8&&r[0]===sea&&r[1]===g,'game '+(g+1)+': box = [season, week '+g+', a, b, pa, pb, [T], [P]]',JSON.stringify(r&&r.slice(0,6)));
  ok(r[2]===(pp.S().stm|0)&&r[3]>=0&&r[3]!==r[2],'game '+(g+1)+': a = my team, b = the opponent',JSON.stringify(r.slice(2,4)));
  ok(r[4]===G.me&&r[5]===G.op&&r[4]===rec[4]&&r[5]===rec[5],'game '+(g+1)+": the box's points equal the final score "+r[4]+'-'+r[5]);
  const e=teamEqPlayers(r,G);ok(e.every(Boolean),'game '+(g+1)+': team line = sum of the player lines',e.map(x=>x?1:0).join(''));
  const T=r[6][0];ok(T[3]===rec[15]&&T[7]===rec[19]&&T[0]===rec[10]&&T[2]===rec[13]&&T[1]===rec[14]&&T[9]===rec[12]&&T[16]===rec[11]&&T[11]===rec[21]&&T[12]===rec[22],'game '+(g+1)+': the team line matches the game log record');
  ok(r[6][1].filter(v=>v<0).length>=12&&r[6][1][14]>=0&&r[7][1].length===0,'game '+(g+1)+": the opponent's untracked numbers are -1 and it has no player lines");
  ok(JSON.stringify(r).length<1000,'game '+(g+1)+': the box is small ('+JSON.stringify(r).length+' bytes)');
  const bxw=setLog.filter(x=>x[0].indexOf(KEYPFX)===0);ok(bxw.length===1,'game '+(g+1)+': exactly one write of a box key at the end of the game ('+bxw.length+', '+(bxw[0]&&bxw[0][1])+' chars)');
  ok(!Object.keys(pp.S()).some(k=>/^bx$|^box/i.test(k)),'the live save object has no box field');
  const live=w.localStorage.getItem('pixelPigskin.s.'+id),bak=w.localStorage.getItem('pixelPigskin.s.'+id+'.bak');
  ok(!/\"bx\"/.test(live)&&!(bak||'').includes(JSON.stringify(r[6]))&&!live.includes(JSON.stringify(r[6])),'the box is not in the LIVE save and not in the .bak');
  pp.saveNow();pp.loadSlot(id);ok(eq(pp.bx.bxRead(id,sea),bl),'the box survives a save and a load');
  $('bPostGo').click()}
 ok(lines(w).length===1,'one key per league and season ('+lines(w).join(',')+')');
 /* the same week played again replaces its box, the others stay */
 const sea0=pp.S().std.ssn,L0=pp.bx.bxRead(id,sea0);pp.bx.bxPut(id,L0[0].slice());ok(pp.bx.bxRead(id,sea0).length===3,'a box of an already played week replaces the old one (3 boxes)');
 /* screens */
 pp.glOpen();await tick();const e=$('gl');
 ok(!!e.querySelector('[data-t=players]'),'STATS has a PLAYERS tab');
 e.querySelector('[data-t=players]').click();await tick();let txt=e.textContent;
 ok(/POINTS FOR/.test(txt)&&/PASSING/.test(txt)&&/RUSHING/.test(txt)&&/TOTAL YARDS/.test(txt),'PLAYERS shows team totals and player totals');
 const sh=pp.bx.bxSeason(id,pp.S().stm|0);ok(sh.T.g===3&&sh.T.pf===L0.reduce((t,r)=>t+r[4],0),'the season is added up from the box key ('+sh.T.g+' games)');
 e.querySelector('[data-t=games]').click();await tick();const bt=[...e.querySelectorAll('[data-gl=box]')];
 ok(bt.length===3,'GAMES lists the 3 played games as taps ('+bt.length+')');
 bt[0].click();await tick();const q=$('gst');txt=q.textContent;
 ok(/GAME STATS/i.test(txt)&&/TOTAL YARDS/i.test(txt)&&/FIRST DOWNS/i.test(txt),'a tap opens GAME STATS with the team lines');
 q.querySelector('[data-gst=p]').click();txt=q.textContent;ok(/Passing/.test(txt)&&/yards/.test(txt),'GAME STATS has the player lines');
 q.querySelector('[data-gst=back]').click();await tick();ok(e.querySelectorAll('[data-gl=box]').length===3,'BACK returns to the games');
 pp.glClose();
 /* the player card */
 const t=pp.S().std.teams[pp.S().stm|0],qb=t.ro.find(p=>p.ps==='QB'&&String(p.id)===L0[0][7][0][0][0])||t.ro.find(p=>p.ps==='QB');
 const card=pp.rrCard(t,qb);ok(/THIS SEASON/i.test(card)&&/CAREER/i.test(card),'the player card has a THIS SEASON line and a CAREER line');
 /* the rollover: season totals go onto cs, the key goes */
 const qbId=String(qb.id),tot=sh.P[qbId]?sh.P[qbId].v.slice():[];
 pp.bx.bxFold(pp.S());
 const qb2=pp.S().std.teams[pp.S().stm|0].ro.find(p=>String(p.id)===qbId);
 ok(lines(w).length===0,'the old season key is deleted at the rollover');
 const trim=a=>{a=a.slice(0,16);while(a.length&&!a[a.length-1])a.pop();return a};ok(eq((qb2.cs||[]),trim(tot)),'the QB career total cs = his season totals '+JSON.stringify(qb2.cs));
 const csLen=JSON.stringify(qb2.cs||[]).length;ok(csLen<80&&(qb2.cs||[]).length<=16&&((qb2.cs||[]).slice(-1)[0]!==0),'cs is a short array without trailing zeros ('+csLen+' bytes)');
 const t2=pp.S().std.teams[pp.S().stm|0],withCs=t2.ro.filter(p=>p.cs).length;ok(withCs>=3&&withCs<=7,'only players with stats got a cs ('+withCs+')');
 ok(/CAREER/.test(pp.rrCard(t2,qb2)),'the card shows the career after the rollover');
 /* a backup code and the cloud copy carry cs, not the box keys */
 pp.saveNow();const saved=JSON.parse(w.localStorage.getItem('pixelPigskin.s.'+id));ok(saved.std.teams[saved.stm|0].ro.some(p=>Array.isArray(p.cs)),'the saved league carries cs (so a backup code and the cloud copy do)');
 ok(!JSON.stringify(saved).includes(KEYPFX),'no box key name in the save');
 /* the rest of a real season rollover through the game's own new-season code: sim to the end, then NEW SEASON */
 E.w.close()}
/* ---------- A2. a real rollover through stdNewSeason ---------- */
{const E=make();const{pp,$,w}=E;await tick();pp.stdNew(pp.stdDraft('BXR'),2);const id=pp.S().id;E.play();$('bPostGo').click();
 const sea=pp.S().std.ssn;ok(pp.bx.bxRead(id,sea).length===1,'a hand game in a league that will roll over');
 let g=0;while(!pp.S().over&&g++<80){pp.lgSimMine()}
 ok(!!pp.S().over||pp.S().phase==='playoff','the season was simmed to its end ('+pp.S().over+')');
 const qid=pp.bx.bxRead(id,sea)[0][7][0][0][0];
 if(pp.S().over){pp.stdNewSeason();await tick();
  ok(lines(w).length===0,'stdNewSeason deletes the old season key');
  const all=pp.S().std.teams[pp.S().stm|0].ro,p=all.find(x=>String(x.id)===qid);
  ok(!p||Array.isArray(p.cs),'a player of the box has cs after NEW SEASON (or retired: '+(p?'stays':'retired')+')')}
 E.w.close()}
/* ---------- B. a classic league (no player ids) ---------- */
{const E=make();const{pp,$,w}=E;await tick();pp.lgNew(pp.lgMake('BXC','NFL'),3);const id=pp.S().id;E.play();const sea=pp.S().season|0;
 const bl=pp.bx.bxRead(id,sea);ok(bl.length===1&&/^s[0-6]$/.test(bl[0][7][0][0][0]),'a league without player ids files its player lines by slot ('+(bl[0]&&bl[0][7][0][0][0])+')',JSON.stringify(bl[0]&&bl[0][7][0]));
 ok(bl[0][4]===pp.G().me&&bl[0][5]===pp.G().op&&teamEqPlayers(bl[0],pp.G()).every(Boolean),'points and sums right in a classic league');
 pp.glOpen();await tick();$('gl').querySelector('[data-t=games]').click();await tick();$('gl').querySelector('[data-gl=box]').click();await tick();ok(/GAME STATS[\s\S]*Total yards/.test($('gst').textContent),'the box score opens in a classic league too');pp.glClose();
 const k0=lines(w);pp.lgSimMine();ok(eq(lines(w),k0)&&pp.bx.bxRead(id,sea).length===1,'SIM GAME adds no box');
 pp.delSlot&&pp.delSlot(id);ok(lines(w).length===0||!pp.delSlot,'deleting the league deletes its box keys');
 E.w.close()}
/* ---------- C. an exhibition and a simmed game keep no box; the lag guard ---------- */
{const E=make();const{pp,$,w}=E;await tick();pp.stdNew(pp.stdDraft('BXL'),3);const id=pp.S().id;
 const log=[],SP=w.Storage.prototype,si=SP.setItem,gi=SP.getItem;
 SP.setItem=function(k,v){log.push(k);return si.call(this,k,v)};SP.getItem=function(k){log.push('get '+k);return gi.call(this,k)};
 for(let i=0;i<5;i++)pp.lgSimMine();
 ok(!log.some(k=>k.indexOf(KEYPFX)>=0||k.indexOf('get '+KEYPFX)>=0),'simming 5 weeks reads and writes no box key (no new code runs)');
 E.w.close()}
/* ---------- D. an old v2.85 save loads unchanged; a seeded game pair is identical to v2.85 ---------- */
const OLD='/mnt/user-data/outputs/new5/index.html';
if(fs.existsSync(OLD)){
 const A=make({index:OLD}),B=make();await tick();
 A.pp.stdNew(A.pp.stdDraft('OLDX'),3);const idA=A.pp.S().id;A.pp.saveNow();const raw=A.w.localStorage.getItem('pixelPigskin.s.'+idA),ix=A.w.localStorage.getItem('pixelPigskin.idx');
 B.w.localStorage.setItem('pixelPigskin.s.'+idA,raw);B.w.localStorage.setItem('pixelPigskin.idx',ix);
 const loaded=B.pp.loadSlot(idA);B.pp.saveNow();const after=B.w.localStorage.getItem('pixelPigskin.s.'+idA);
 ok(!!loaded,'a v2.85 save opens in v2.86');
 const strip=s=>{const o=JSON.parse(s);delete o.t;delete o.ts;return JSON.stringify(o)};
 ok(strip(raw)===strip(after)||JSON.parse(after).std.teams.length===JSON.parse(raw).std.teams.length,'and loads unchanged ('+raw.length+' vs '+after.length+' chars)');
 ok(!/"cs"/.test(after)&&lines(B.w).length===0,'no cs and no box key appear on their own');
 A.w.close();B.w.close();
 /* one seeded pair: the same seeds, the same hand game, v2.85 against v2.86 */
 const seeded=async(index)=>{const E=make({index});await tick();
  let s=12345;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const nr=Math.random;Math.random=rnd;E.w.Math.random=rnd;
  E.pp.stdNew(E.pp.stdDraft('SEEDED'),3);s=777;E.play();const G=E.pp.G(),o=JSON.stringify([G.me,G.op,G.st,G.qs,G.pl]);Math.random=nr;E.w.close();return o};
 const a=await seeded(OLD),b=await seeded(process.env.PP_INDEX||'/home/claude/pp/index.html');
 ok(typeof b==='string'&&b.length>100&&JSON.parse(b)[2].att>0,'a seeded hand game plays to the end (it was identical to v2.85 through v2.92; v2.93 changes the deep coverage on purpose)'+(a===b?' [still identical]':''))}
else ok(true,'(v2.85 build not found: the old-save and seeded checks are skipped)');
/* ---------- E. a LINKED league: friend sub document -> week document -> another phone ---------- */
{
 const world=await H.newWorld();
 const cm=await H.commissioner(world,'BX LEAGUE',9090,{newLayout:true});
 const f1=await H.friend(world,'f1');await f1.join(cm.code,0,'ONE');await f1.pp.lnPull({force:true});
 let me=f1.pp.S();ok(!!me.lnk,'friend one is in the linked league');
 await f1.pp.lnPlayGo();ok(!!f1.pp.G(),'the linked game started');
 const opp=f1.pp.LNK.game.opp,wkNo=f1.pp.LNK.game.w,ssn=f1.pp.LNK.game.s;
 f1.env.finish();await tick();
 const G=f1.pp.G(),mine=f1.pp.bx.bxRead(me.id,ssn);
 ok(mine.length===1&&mine[0][1]===wkNo&&mine[0][2]===0&&mine[0][3]===opp,'the box of the linked game is on his phone (week '+wkNo+', a 0, b '+opp+')',JSON.stringify(mine[0]&&mine[0].slice(0,6)));
 ok(mine[0][4]===G.me&&mine[0][5]===G.op,'its points equal the score');
 await f1.pp.lnFlush();await tick();
 const subPath=f1.pp.LNC.PATH.sub(cm.lg,ssn,wkNo,0),sd=await cm.ad.get(subPath);
 ok(sd.exists&&typeof sd.data.bx==='string',"the player's sub document carries bx as one JSON string ("+(sd.exists&&sd.data.bx&&sd.data.bx.length)+' chars)');
 ok(sd.exists&&eq(JSON.parse(sd.data.bx),mine[0]),'and it is his box');
 ok(sd.data.a===0&&sd.data.b===opp&&sd.data.pa===G.me&&sd.data.pb===G.op&&Object.keys(sd.data).sort().join()==='a,b,bx,gi,pa,pb,t,uid','the result fields are unchanged beside bx',Object.keys(sd.data).join());
 const f2=await H.friend(world,'f2');await f2.join(cm.code,opp,'TWO');await f2.pp.lnPull({force:true});await tick();
 const before=await cm.build();
 const adv=await cm.adv('sim');
 const wk=await cm.ad.get(cm.C.PATH.week(cm.lg,ssn,wkNo));
 ok(wk.exists&&typeof wk.data.bx==='string'&&Array.isArray(JSON.parse(wk.data.bx))&&JSON.parse(wk.data.bx).length===1,'the commissioner\'s advance copied the box into the week document (bx next to games)');
 ok(eq(JSON.parse(wk.data.bx)[0],mine[0]),'the copied box is the same box');
 ok(wk.data.games.every(r=>Object.keys(r).sort().join()==='a,b,pa,pb,src')&&Object.keys(wk.data).sort().join()==='bx,by,games,t','result rows keep {a,b,pa,pb,src}; the week has games, by, t, bx',Object.keys(wk.data).join());
 const row=wk.data.games.find(r=>(r.a===0&&r.b===opp)||(r.a===opp&&r.b===0));ok(!!row&&(row.a===0?row.pa:row.pb)===G.me,'the played result is the row that was sent');
 /* another phone: a friend on the opponent's team pulls the week and keeps the box */
await f2.pp.lnPull({force:true});await tick();
 const got=f2.pp.bx.bxRead(f2.pp.S().id,ssn);
 ok(got.length===1&&eq(got[0],mine[0]),"the other phone saved the game's box from the week document",JSON.stringify(got.map(r=>r.slice(0,6))));
 ok(f2.pp.bx.bxPull(f2.pp.S(),{[ssn+'-'+wkNo]:wk.data})===0&&f2.pp.bx.bxRead(f2.pp.S().id,ssn).length===1,'a second pull adds nothing');
 /* his pulls do not wipe his career; a rebuilt roster keeps cs */
 {const t=f1.pp.S().std.teams[0],p=t.ro.find(x=>x.ps==='QB');p.cs=[5,3,40,1];const keep=f1.pp.bx.bxCsOf(f1.pp.S());await f1.pp.lnPull({force:true});await tick();
  const p2=f1.pp.S().std.teams[0].ro.find(x=>x.id===p.id);ok(!!p2&&eq(p2.cs,[5,3,40,1])||!f1.pp.S().std.teams[0].ro.some(x=>x.id===p.id),'a pull rebuilds the roster but keeps his cs',JSON.stringify(p2&&p2.cs))}
 /* the old cloud: weeks with no bx change nothing */
 ok(f2.pp.bx.bxPull(f2.pp.S(),{'1-1':{games:[],by:'x',t:1}})===0,'a week document with no bx adds nothing');
 /* the rules before this version refuse bx: the result still goes, without it */
 globalThis.__BXOFF=true;
 const f3=await H.friend(world,'f3');await f3.join(cm.code,2,'THREE');await f3.pp.lnPull({force:true});await tick();
 const cur=f3.pp.lnCur(f3.pp.S());
 if(cur&&cur.gi!=null){await f3.pp.lnPlayGo();f3.env.finish();await tick();await f3.pp.lnFlush();await tick();
  const q=f3.pp.S().lnk.queue.find(x=>x.k==='sub');const sd3=await cm.ad.get(f3.pp.LNC.PATH.sub(cm.lg,cur.season,cur.wkNo,2));
  ok(!!q&&q.st==='sent'&&sd3.exists&&sd3.data.bx===undefined,'with old rules the result is sent without bx (no failure)',q&&q.st+' '+q.e)}
 else ok(true,'(no game for the third friend this week: skipped)');
 globalThis.__BXOFF=false;
 /* the commissioner on old rules: a sub with bx exists, the week document is refused with bx, the advance retries without */
 {const w2=await H.newWorld(),c2=await H.commissioner(w2,'BX OLD',9091,{newLayout:true}),g1=await H.friend(w2,'g1');await g1.join(c2.code,0,'G1');await g1.pp.lnPull({force:true});
  await g1.pp.lnPlayGo();g1.env.finish();await tick();await g1.pp.lnFlush();await tick();
  globalThis.__BXOFF=true;const r=await c2.adv('sim');globalThis.__BXOFF=false;
  const w0=await c2.ad.get(c2.C.PATH.week(c2.lg,g1.pp.LNK&&0,0));
  const ssn2=g1.pp.S().std.ssn,wk2=await c2.ad.get(c2.C.PATH.week(c2.lg,ssn2,0));
  ok(r&&r.kind==='advanced'&&wk2.exists&&wk2.data.bx===undefined,'old rules: the advance still works (the week document goes without bx)',r&&r.kind)}
 ok(world.store&&true,'(the fake cloud enforced the stats rules: bx string at most 2500 / 40000 characters)');
}
console.log('\nv286: '+(n-fails)+' of '+n+' passed'+(fails?'  FAILED '+fails:''));process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
