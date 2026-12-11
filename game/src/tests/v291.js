const PPV=require('./ver.js');
/* v2.91 suite: PLAYOFF GAMES COUNT IN THE RECORD YOU SEE (STANDINGS, TOP 25, hub, banner) and the TOP 25 says which conference round it follows.
   The engine record (seeds, order, tie-breaks) is the regular season and does not move; every team of the adapter carries x = the record with its playoff games; nothing is saved. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const J=JSON.stringify;
(async()=>{
 const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.90').test(page)&&PPV.sw('60').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: APP_VERSION 2.91, sw.js pp-v61');
 const E=make({}),{w,pp,$}=E;seeded(w,640);const H=pp.HOME;H.lk='COL';H.rk=true;H.cpo=true;H.cpn=4;pp.hmTab('new');pp.hmDraft();H.pick=0;pp.hmStart();const S=pp.S(),L=S.std,STD=pp.STD,nG=L.sch.length;
 ok(S&&L.shape.pr&&L.shape.cp===4,'1: a COLLEGE league with PLAYOFFS BY RANK and CONFERENCE PLAYOFFS 4 (cp '+(L.shape&&L.shape.cp)+')');
 /* the engine drives the league one step at a time so every state in between can be looked at (my team is not asked to play) */
 const sync=()=>{pp.stdSync(S);return S.lg};
 for(let wk=0;wk<nG;wk++)STD.playWeek(L,wk);
 let V=sync();
 const regOnly=V.rec.every((r,i)=>!r.x&&r.w===L.teams[i].rc[0]&&r.l===L.teams[i].rc[1]);
 ok(regOnly,'2: after the regular season no team has x (the record is the regular season)');
 ok(!/include playoff games/i.test((()=>{pp.lgOpenStand();pp.ST.tab='st';pp.lgStand();return $('stand').innerHTML})()),'2: and no playoff note shows on STANDINGS');
 const t0=V.t25;ok(t0&&t0.w===nG,'2: the TOP 25 is "after week '+nG+'" ('+(t0&&t0.w)+')');
 const reg=L.teams.map(t=>t.rc.slice());
 const rc=pp.LGSTD.confRounds(L.shape),total=pp.LGSTD.rounds(L.shape);
 ok(rc===2,'3: 2 conference rounds (cp 4), '+total+' rounds in all');
 /* conference round 1 */
 const r1=STD.playoffRoundWith(L,[],{});V=sync();
 const g=r1.games[0],hId=g.h,aId=g.a,ws=g.sc[0]>g.sc[1]?hId:aId,ls=ws===hId?aId:hId;
 const x=id=>V.rec[id].x;
 ok(x(ws)&&x(ws).w===reg[ws][0]+1&&x(ws).l===reg[ws][1]&&x(ls).l===reg[ls][1]+1&&x(ls).w===reg[ls][0],'4: after conference round 1 the winner has one more win and the loser one more loss (x)');
 ok(x(ws).pf===reg[ws][3]+(ws===hId?g.sc[0]:g.sc[1])&&x(ws).pa===reg[ws][4]+(ws===hId?g.sc[1]:g.sc[0]),'4: points for and against include the playoff game');
 ok(V.rec[ws].w===reg[ws][0]&&L.teams[ws].rc[0]===reg[ws][0]&&L.teams[ws].rc[3]===reg[ws][3],'4: the regular season numbers (rec.w and the engine rc) did not move: seeds and order are safe');
 const played=new Set(r1.games.flatMap(q=>[q.h,q.a]));
 ok(V.rec.every((r,i)=>played.has(i)?!!r.x:!!r.x&&r.x.w===reg[i][0]&&r.x.l===reg[i][1]),'4: a team that did not play keeps the same record in x');
 ok(V.t25.w===nG+1,'4: the TOP 25 moved after the conference round (w '+V.t25.w+')');
 /* the screens */
 const scr=tab=>{pp.lgOpenStand();pp.ST.tab=tab;pp.lgStand();return $('stand').innerHTML};
 pp.ST.cf=V.teams[ws].conf;let h=scr('st');
 const wl=q=>q.w+'-'+q.l;
 const row=id=>{const m=h.match(new RegExp('<tr[^>]*><td class="rk">\\d+</td><td class="nm"><span class="in">(?:(?!</tr>).)*?<span class="tn">'+V.teams[id].name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</span></span></td><td>([^<]*)</td>'));return m&&m[1]};
 ok(row(ws)===wl(x(ws))+(x(ws).t?'-'+x(ws).t:''),'5: STANDINGS shows the winner at the updated record ('+row(ws)+')');
 ok(/W-L-T, DIF, PF AND PA INCLUDE PLAYOFF GAMES/i.test(h)||/include playoff games/i.test(h),'5: STANDINGS says the playoff games are in, and that the order is the regular season');
 pp.ST.cf=V.teams[ls].conf;h=scr('st');
 ok(row(ls)===wl(x(ls))+(x(ls).t?'-'+x(ls).t:''),'5: and the loser at his ('+row(ls)+')');
 h=scr('t25');
 ok(/AFTER CONFERENCE ROUND 1/i.test(h),'6: TOP 25 header says AFTER CONFERENCE ROUND 1');
 const inQ=V.t25.r.includes(ws)?ws:V.t25.r.includes(ls)?ls:V.t25.r[0],rowQ=(()=>{const m=h.match(new RegExp('<span class="tn">'+V.teams[inQ].name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</span></span></td><td>([^<]*)</td>'));return m&&m[1]})();
 ok(rowQ===wl(x(inQ))+(x(inQ).t?'-'+x(inQ).t:''),'6: TOP 25 shows a ranked team at the updated record ('+rowQ+')');
 ok(/W-L-T INCLUDES PLAYOFF GAMES/i.test(h),'6: TOP 25 has the one-line note');
 ok(pp.hbRec(V.rec[ws])===wl(x(ws))+(x(ws).t?'-'+x(ws).t:''),'7: the hub and banner record (hbRec) follows the same numbers');
 /* conference round 2 (the conference titles): champions, then the national field is the champions + the top ranks, seeded by the ranking */
 STD.playoffRoundWith(L,[],{});V=sync();
 ok(V.t25.w===nG+2,'8: after the conference titles the TOP 25 says round 2 (w '+V.t25.w+')');
 h=scr('t25');ok(/AFTER CONFERENCE ROUND 2/i.test(h),'8: and the screen says so');
 const cc=L.po.cc,seeds=L.po.seeds[0],order=STD.pollOrder(L,nG+rc);
 ok(cc&&cc.length===L.shape.nc&&cc.every(c=>seeds.includes(c)),'8: every conference champion goes on to the national field ('+cc.length+' champions)');
 const at=new Map(order.map((id,i)=>[id,i])),rest=seeds.filter(id=>!cc.includes(id)),best=order.filter(id=>!cc.includes(id)).slice(0,L.shape.po-cc.length);
 ok(seeds.length===L.shape.po&&J(rest.slice().sort((a,b)=>at.get(a)-at.get(b)))===J(best),'8: the rest of the field is the best of the ranking ('+rest.length+' at-large)');
 ok(seeds.every((id,i)=>i===0||at.get(seeds[i-1])<at.get(id)),'8: the field is seeded by the ranking');
 /* the national rounds: records keep counting */
 let k=0,lastRound=null;while(true){const nx=STD.nextGames(L);if(nx.kind!=='po'||k++>8)break;lastRound=STD.playoffRoundWith(L,[],{});}
 V=sync();
 const allPo=L.res.filter(r=>r.wk>=nG);
 const tot=L.teams.map((t,i)=>[...allPo.reduce((a,r)=>{if(r.h===i){a[3]+=r.sc[0];a[4]+=r.sc[1];r.sc[0]>r.sc[1]?a[0]++:r.sc[0]<r.sc[1]?a[1]++:a[2]++}else if(r.a===i){a[3]+=r.sc[1];a[4]+=r.sc[0];r.sc[1]>r.sc[0]?a[0]++:r.sc[1]>r.sc[0]?0:r.sc[1]<r.sc[0]?a[1]++:a[2]++}return a},reg[i].slice())]);
 ok(V.rec.every((r,i)=>r.x&&r.x.w===tot[i][0]&&r.x.l===tot[i][1]&&r.x.pf===tot[i][3]&&r.x.pa===tot[i][4]),'9: after the whole postseason every team\'s x = regular season + every playoff game (conference, national, consolation), '+allPo.length+' playoff games');
 const champ=L.po.ch,fin=L.res.filter(r=>r.wk>=nG).slice(-1);
 ok(champ!=null&&V.rec[champ].x.w>V.rec[champ].w,'9: the champion\'s record shows his playoff wins ('+hbR(V.rec[champ])+' against '+V.rec[champ].w+'-'+V.rec[champ].l+' in the regular season)');
 function hbR(r){return pp.hbRec(r)}
 h=scr('t25');ok(/AFTER CONFERENCE ROUND 2/i.test(h),'9: the TOP 25 still follows the last conference round (it is not redrawn by the national rounds)');
 ok(pp.STD.checkLeague(L).length===0&&E.errs.length===0,'10: the league record is still valid, no errors ('+J(E.errs.slice(0,2)).slice(0,160)+')');
 /* no playoffs, no change: a league that has not reached the playoffs and a classic league have no x */
 {const E2=make({}),{w:w2,pp:p2}=E2;seeded(w2,7);const H2=p2.HOME;H2.lk='NFL';p2.hmTab('new');p2.hmDraft();p2.hmStart();const S2=p2.S();
  ok(S2.lg.rec.every(r=>!r.x),'11: a new NFL league has no x on any team');ok(p2.hbRec({w:3,l:2,t:1})==='3-2-1'&&p2.hbRec({w:3,l:2,t:0})==='3-2','11: hbRec without x is the old text')}
 console.log('v2.91: '+(n-fails)+' passed, '+fails+' failed');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+(e&&e.stack||e));process.exit(1)});
