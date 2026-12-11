const PPV=require('./ver.js');
/* v2.69 suite: the PLAYOFFS tab shows the CURRENT PICTURE (with a note) while the regular season is on, and the bracket is a diagram: round columns, every game centered between the two games that feed it, lines drawn by CSS, the winner's line yellow. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const play=(kind,o)=>{const E=make({}),{w,pp,$}=E;seeded(w,2690+kind.length+(o.s||0));const H=pp.HOME;H.lk=kind;H.cpo=!!o.cp;H.cpn=o.cp||4;pp.hmTab('new');pp.hmStart();E.S=pp.S();return E};
const view=(E,pv,w0)=>{const{pp,$}=E;if(!w0&&!(pp.S().week>0))pp.S().week=1;   /* v3.37: before week 1 the tab is one line; these checks read the picture */pp.lgOpenStand();pp.ST.tab='po';pp.lgPvSet(pv);pp.lgStand();return $('stand').innerHTML};
/* the bracket as data: per section, per column, per slot, the team names in it (TBD = []) */
const diagram=E=>[...E.$('stand').querySelectorAll('.bdb')].map(b=>[...b.querySelectorAll('.bdc')].map(c=>[...c.querySelectorAll('.bdp')].map(s=>({tbd:!!s.querySelector('.bdm.tbd'),names:[...s.querySelectorAll('.bdnm')].map(x=>x.textContent),cls:s.className,w:[...s.querySelectorAll('.bdt.w .bdnm')].map(x=>x.textContent)}))));
const shape=(d,m)=>{let good=true,why='';d.forEach(sec=>{for(let k=0;k<sec.length-1;k++){const cur=sec[k],nx=sec[k+1];if(cur.length!==2*nx.length){good=false;why='slot counts';return}
  nx.forEach((q,j)=>{if(q.tbd)return;const a=cur[2*j],b=cur[2*j+1];const has=(s,t)=>s.names.includes(t);
   if(!(has(a,q.names[0])&&has(b,q.names[1])||has(a,q.names[1])&&has(b,q.names[0]))){good=false;why='feeders of '+q.names.join(' v ')+' are not in slots '+(2*j)+' and '+(2*j+1)}})}});ok(good,m+(good?'':' ('+why+')'))};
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
  ok(/CURRENT PICTURE ONLY/i.test(h)&&/NO GAMES PLAYED YET/i.test(h),'1: the PLAYOFFS table says it is only the current picture (no games yet)');
  ok((h.match(/class="pot"/g)||[]).length===2&&(h.match(/<tr class="(me)?"?>|<tr>|<tr class="me">/g)||[]).length>=14,'1: two conference tables of 7 seeds');
  h=view(E,'b');ok(/class="bdw"/.test(h)&&/CURRENT PICTURE ONLY/i.test(h)&&(h.match(/class="bdm( tbd| bye)?"/g)||[]).length===15,'1: the BRACKET shows the first round, the note and the TBD rounds (15 boxes)');
  ok(before===JSON.stringify(L),'1: looking at the current picture changes nothing in the league record');
  for(let i=0;i<4;i++)pp.lgSimMine();
  h=view(E,'t');ok(/AFTER WEEK 4 OF 17/i.test(h),'1: after 4 games the note says AFTER WEEK 4 OF 17');
  const sd=pp.S().lg.pv.seeds,all=[].concat(...sd);ok(sd.length===2&&sd.every(x=>x.length===7)&&new Set(all).size===14,'1: the picture has 7 different teams per conference');
  const wk0=L.wk;ok(pp.S().lg.pv.wk===wk0,'1: and it is the picture after the games played so far');
  /* the picture follows the standings: the seed-1 team of a conference has no worse record than the 7th */
  const rec=id=>L.teams[id].rc[0]-L.teams[id].rc[1];ok(sd.every(x=>rec(x[0])>=rec(x[6])),'1: seed 1 is no worse than seed 7');
  let g=0;while(!S.over&&g++<80&&!(L.po&&L.wk>=nG))pp.lgSimMine();
  ok(pp.S().lg.pv==null&&pp.S().lg.po!=null,'1: once the season is over the real playoffs replace the picture');
  h=view(E,'t');ok(!/CURRENT PICTURE ONLY/i.test(h),'1: and the note is gone');
  E.w.close()}
 {const E=play('8',{}),{pp}=E;let h=view(E,'b');ok(/CURRENT PICTURE ONLY/i.test(h)&&(h.match(/class="bdm( tbd| bye)?"/g)||[]).length===3,'1: 8 TEAMS: the picture shows two semifinals and the final');
  h=view(E,'t');ok(/class="pot"/.test(h)&&/CURRENT PICTURE ONLY/i.test(h),'1: 8 TEAMS: the table has the note');E.w.close()}
 {const E=play('COL',{cp:4}),{pp}=E;pp.lgSimMine();pp.lgSimMine();let h=view(E,'b');ok(/CURRENT PICTURE ONLY/i.test(h)&&/ATLANTIC PLAYOFF/.test(h)&&/NATIONAL FIELD IS SET AFTER THE CONFERENCE ROUNDS/i.test(h),'1: COLLEGE with conference playoffs: the conference brackets as they stand, the national field after them');E.w.close()}
 /* 2: the diagram */
 {const E=play('NFL',{}),{pp,$}=E;
  let h=view(E,'b');let d=diagram(E);
  ok(d.length===3&&d[0].length===3&&d[1].length===3&&d[2].length===1,'2: NFL: two conference diagrams of 3 round columns and the championship');
  ok(d[0].map(c=>c.length).join()==='4,2,1'&&d[1].map(c=>c.length).join()==='4,2,1','2: each bracket is 4 slots, 2 slots, 1 slot (a bye is a slot)');
  shape(d,'2: current picture: every column is half as long as the one before');
  ok(/class="bdc first"/.test(h)&&/class="bdc last"/.test(h)&&(h.match(/class="bdp up"/g)||[]).length===6&&(h.match(/class="bdp dn"/g)||[]).length===6,'2: feeder slots are marked top / bottom of their pair (the lines join them): 6 and 6');
  ok(d[0][0][0].names.length===1&&/BYE/.test(h)&&d[0][0].some(s=>s.cls.includes('up')),'2: the bye shows as a slot with BYE');
  ok(/\.bdp\.up::after\{top:50%;bottom:0\}/.test(src)&&/\.bdp\.dn::after\{top:0;bottom:50%\}/.test(src)&&/\.bdc:not\(\.first\) \.bdm::before/.test(src),'2: the CSS draws the elbow lines (vertical halves, a stub into every game after the first round)');
  ok(!/class="bkw"|class="bkg|class="bkt/.test(h),'2: the old column list is gone');
  E.w.close()}
 /* a league where MY team is in the playoffs, so the rounds can be played one at a time */
 let E=null;for(let t=0;t<8&&!E;t++){const e=play('NFL',{s:t}),S=e.S,L=S.std,nG=L.sch.length;let g=0;while(!S.over&&g++<80&&!(L.po&&L.wk>=nG))e.pp.lgSimMine();if(!S.over&&L.po)E=e;else e.w.close()}
 ok(!!E,'2: found a run where my team makes the playoffs');
 if(E){const{pp}=E,S=E.S;let h=view(E,'b'),d=diagram(E);
  shape(d,'2: playoffs open, nothing played: every game sits between the two slots that feed it');
  let sawAdv=0,partial=0,rounds=0;{const L=S.std;
   while(L.po&&L.po.ch==null&&rounds++<8){pp.STD.playoffRoundWith(L,[]);pp.stdSync(S);h=view(E,'b');d=diagram(E);shape(d,'2: after playoff round '+rounds+': every game sits between the two slots that feed it');
    sawAdv=Math.max(sawAdv,(h.match(/class="bdp (up|dn) adv"/g)||[]).length);if(d.some(sec=>sec.some(col=>col.some(s=>s.tbd))))partial++}}
  h=view(E,'b');d=diagram(E);
  shape(d,'2: finished: every game sits between the two slots that feed it');
  ok(sawAdv>=2,'2: the lines of the teams that went on are marked (yellow): '+sawAdv+' at the most');
  ok(partial>=1,'2: part of the way through, later rounds were still TO BE DECIDED ('+partial+' views)');
  ok(d.every(sec=>sec.every(col=>col.every(s=>!s.tbd))),'2: finished: no TO BE DECIDED left');
  ok(/CHAMPION:/i.test(h)&&/class="bdt w"/.test(h),'2: the champion line and the winners in bold');
  E.w.close()}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' PASSED');process.exit(fails?1:0)})();
