const PPV=require('./ver.js');
/* v2.69 suite: the PLAYOFFS tab shows the CURRENT PICTURE (with a note) while the regular season is on, and the bracket is a diagram: round columns, every game centered between the two games that feed it, lines drawn by CSS, the winner's line yellow. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const play=(kind,o)=>{const E=make({}),{w,pp,$}=E;seeded(w,2690+kind.length+(o.s||0));const H=pp.HOME;H.lk=kind;H.cpo=!!o.cp;H.cpn=o.cp||4;pp.hmTab('new');pp.hmStart();E.S=pp.S();return E};
const view=(E,pv,w0)=>{const{pp,$}=E;if(!w0&&!(pp.S().week>0))pp.S().week=1;   /* v3.37: before week 1 the tab is one line; these checks read the picture */pp.lgOpenStand();pp.ST.tab='po';pp.lgStand();E.B=pp.LGX.brackets(pp.S().lg,pp.lgCfg(pp.S().lg))||[];E.B.tw=i=>pp.S().lg.teams[i].name;return $('stand').innerHTML};/* v6.06 (#617): the bracket is data now (LGX.brackets): E.B *//* v5.96 (#608): the page is lgx.js: one bracket at a time, no table *///;
/* the bracket as data: per section, per column, per slot, the team names in it (TBD = []) */
const diagram=E=>E.B.map(b=>b.k);
/* every known team of a later game stands in the slot that feeds its side, or had the week off */
const shape=(d,m)=>{let good=true,why='';d.forEach(sec=>{for(let k=1;k<sec.length;k++){sec[k].forEach((q,j)=>q.t.forEach((id,s)=>{if(id==null)return;const f=q.f[s],a=f>=0?sec[k-1][f]:null;if(f>=0&&!(a&&a.t.includes(id)&&(a.w==null||a.w===id))){good=false;why='round '+k+' game '+j}}));const u=sec[k].flatMap(q=>q.f).filter(f=>f>=0);if(new Set(u).size!==u.length||u.length!==sec[k-1].length){good=false;why='slots of round '+k}}});ok(good,m+(good?'':' ('+why+')'))};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.70').test(src),'APP_VERSION 2.70');ok(PPV.sw('40').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'sw.js CACHE_VERSION pp-v40 or later');
 /* 1: the current picture */
 {const E=play('NFL',{}),{pp,$}=E,S=E.S,L=S.std,nG=L.sch.length;
  const before=JSON.stringify(L);
  let h=view(E,'t',1);
  ok(L.po==null&&pp.S().lg.po==null,'1: NFL, no games played: the playoffs are NOT opened (L.po stays null)');
  ok(/The playoff picture starts after week 1\./.test(h),'1: v3.37: before week 1 the PLAYOFFS tab is one line');
  pp.S().week=1;h=view(E,'t');   /* v3.37: the picture table shows from week 1 on; the checks below read it */
  ok(/If the season ended today/.test(h),'1: PLAYOFFS says it is only the picture of today');
  h=view(E,'b');ok(/class="lgbo"/.test(h)&&E.B.reduce((a,b)=>a+b.k.flat().length,0)===12&&/Winner/.test(h),'1: the BRACKET shows the first round and the open rounds (6 games a conference)');
  ok(before===JSON.stringify(L),'1: looking at the current picture changes nothing in the league record');
  for(let i=0;i<4;i++)pp.lgSimMine();
  h=view(E,'t');ok(/number 1 team gets the first week off/.test(h),'1: it says who has the first week off');
  const sd=pp.S().lg.pv.seeds,all=[].concat(...sd);ok(sd.length===2&&sd.every(x=>x.length===7)&&new Set(all).size===14,'1: the picture has 7 different teams per conference');
  const wk0=L.wk;ok(pp.S().lg.pv.wk===wk0,'1: and it is the picture after the games played so far');
  /* the picture follows the standings: the seed-1 team of a conference has no worse record than the 7th */
  const rec=id=>L.teams[id].rc[0]-L.teams[id].rc[1];ok(sd.every(x=>rec(x[0])>=rec(x[6])),'1: seed 1 is no worse than seed 7');
  let g=0;while(!S.over&&g++<80&&!(L.po&&L.wk>=nG))pp.lgSimMine();
  ok(pp.S().lg.pv==null&&pp.S().lg.po!=null,'1: once the season is over the real playoffs replace the picture');
  h=view(E,'t');ok(!/If the season ended today/.test(h),'1: and the note is gone');
  E.w.close()}
 {const E=play('8',{}),{pp}=E;let h=view(E,'b');ok(/If the season ended today/.test(h)&&(h.match(/class="lgpt/g)||[]).length===4,'1: 8 TEAMS: the picture shows two semifinals and the final');
  E.w.close()}
 {const E=play('COL',{cp:4}),{pp}=E;pp.lgSimMine();pp.lgSimMine();let h=view(E,'b');ok(/If the season ended today/.test(h)&&E.B.some(b=>/ATLANTIC/.test(b.n))&&/The winner is in the national playoff/i.test(h),'1: COLLEGE with conference playoffs: the conference brackets as they stand, the national field after them');E.w.close()}
 /* 2: the diagram */
 {const E=play('NFL',{}),{pp,$}=E;
  let h=view(E,'b');let d=diagram(E);
  ok(d.length===2&&d[0].length===3&&d[1].length===3&&/PIGSKIN BOWL/.test(h),'2: NFL: two conference diagrams of 3 round columns and the championship');
  ok(d.every(x=>x.map(c=>c.length).join()==='3,2,1'),'2: each bracket is 3 games, 2 games, 1 game');
  shape(d,'2: current picture: every column is half as long as the one before');
  ok(d[0][1].some(x=>x.t[0]===E.B[0].sd[0]&&x.t[1]==null),'2: the team with the week off waits in the second round');
  ok(!/class="bkw"|class="bkg|class="bkt/.test(h),'2: the old column list is gone');
  E.w.close()}
 /* a league where MY team is in the playoffs, so the rounds can be played one at a time */
 let E=null;for(let t=0;t<8&&!E;t++){const e=play('NFL',{s:t}),S=e.S,L=S.std,nG=L.sch.length;let g=0;while(!S.over&&g++<80&&!(L.po&&L.wk>=nG))e.pp.lgSimMine();if(!S.over&&L.po)E=e;else e.w.close()}
 ok(!!E,'2: found a run where my team makes the playoffs');
 if(E){const{pp}=E,S=E.S;let h=view(E,'b'),d=diagram(E);
  shape(d,'2: playoffs open, nothing played: every game sits between the two slots that feed it');
  let partial=0,rounds=0;{const L=S.std;
   while(L.po&&L.po.ch==null&&rounds++<8){pp.STD.playoffRoundWith(L,[]);pp.stdSync(S);h=view(E,'b');d=diagram(E);shape(d,'2: after playoff round '+rounds+': every game sits between the two slots that feed it');
    if(d.some(sec=>sec.some(col=>col.some(s=>!s.s))))partial++}}
  h=view(E,'b');d=diagram(E);
  shape(d,'2: finished: every game sits between the two slots that feed it');
  
  ok(partial>=1,'2: part of the way through, later rounds were still TO BE DECIDED ('+partial+' views)');
  ok(d.every(sec=>sec.every(col=>col.every(s=>s.s&&s.w!=null))),'2: finished: no TO BE DECIDED left');
  ok(/won it all!/.test(h)&&/lgbr out|lgbr me out/.test(h),'2: the champion line, the losers dim');
  E.w.close()}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' PASSED');process.exit(fails?1:0)})();
