/* v4.73 (#155 BUILD A: SEASON AND KICKS) check. usage: node v473.js (jsdom) */
const make=require('./glenv.js'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(7[3-9]|[89]\d))"/.test(html),'0: version 4.73 or later');
 const casual=w=>{w.localStorage.setItem('pixelPigskin.style','casual');w.localStorage.setItem('pixelPigskin.kicks','AUTO');w.localStorage.setItem('pixelPigskin.autoup','AUTO')};
 /* 1. AUTO kicks in CASUAL */
 {const E=make({pre:casual}),{w,pp}=E;pp.xhQuick();const G=pp.G();
  pp.showKickoffChoice();await new Promise(r=>setTimeout(r,0));ok(pp.G().mode!=='kickoff','1: CASUAL + AUTO: the kickoff kicks by itself (mode '+pp.G().mode+')');
  pp.G().mode='banner';pp.showPatChoice();await new Promise(r=>setTimeout(r,0));ok(pp.G().mode!=='patchoice','1: CASUAL + AUTO: the extra point kicks by itself (mode '+pp.G().mode+')');
  /* 5. CASUAL 4th down: two choices */
  const g=pp.G();g.mode='presnap';g.down=4;g.los=70;g.fd=74;g.bn=null;const it=pp.gpItems().map(x=>x[0]);
  ok(it.length===2&&/^GO FOR IT/.test(it[0])&&/^(FIELD GOAL|PUNT)/.test(it[1])&&!it.some(x=>/\[[A-Z]\]/.test(x)),'5: CASUAL 4th down: GO FOR IT and the suggested kick, no key letters on touch ('+it.join(' | ')+')');
  g.los=30;g.fd=33;const it2=pp.gpItems().map(x=>x[0]);ok(it2.length===2&&/^PUNT/.test(it2[1]),'5: CASUAL 4th down at your 30: GO FOR IT and PUNT ('+it2.join(' | ')+')');
  /* 4. THEIR DRIVE */
  g.mode='presnap';pp.TD.s={plays:6,yd:72,pts:7,kind:'td',sub:'td',pl:[{desc:'Run +4'},{desc:'Pass +23'},{desc:'Pass +12',td:true}],text:'6 PLAYS'};
  pp.showBanner('OPPONENT DRIVE','6 PLAYS',2.7,()=>{},'#fff');const c=w.document.querySelector('.tdc');
  ok(!!c&&/THEIR DRIVE/.test(c.textContent)&&/6 plays, 72 yards · Touchdown, \+7/.test(c.textContent)&&/Best play: a 23-yard pass\./.test(c.textContent)&&pp.G().bn.left>=4,'4: THEIR DRIVE card on a scoring drive, about 4 s ('+(c&&c.textContent)+')');
  pp.TD.s={plays:2,yd:5,pts:0,kind:'pt',sub:'punt',pl:[]};pp.tdClear();pp.showBanner('OPPONENT DRIVE','x',2.7,()=>{},'#fff');ok(!w.document.querySelector('.tdc'),'4: no card on a short drive without a score');
  /* 4. box score: no rows of "-" in their column */
  g.ost={dr:3,pl:14,yd:150,td:1,fg:1,to:0,pt:1};const bx=pp.boxHTML(false),team=bx.split('TEAM STATS')[1].split('</table>')[0];
  ok(!/<td>-<\/td><\/tr>/.test(team)&&/150/.test(team)&&/3 \/ 14/.test(team),'4: halftime box: their column shows yards and drives, no "-" rows');
  /* 6. wind */
  ok(pp.windWords(4,3)==='WIND 8 MPH, AT YOUR BACK, BLOWING RIGHT'&&pp.windWords(0,0)==='NO WIND'&&pp.windMph(4,3)===8,'6: one wind wording ('+pp.windWords(4,3)+')');
  g.wind={c:4,a:0};ok(pp.windTxt()==='WIND 6 MPH, BLOWING RIGHT','6: the kick sheet uses the same words ('+pp.windTxt()+')');
  /* 6. defense pick header */
  g.me=7;g.op=0;ok(/up 7-0/.test(pp.dcSit())&&!/up 7 7-0/.test(pp.dcSit()),'6: defense pick header says "up 7-0"');
  /* 6. play style mix */
  pp.styPick('casual',true);ok(pp.styMix()==='','6: CASUAL as set: no mix line');w.localStorage.setItem('pixelPigskin.kicks','AIM');ok(pp.styMix()==='CUSTOM: CASUAL with your own kicks','6: KICKS changed: "'+pp.styMix()+'"');
  ok(pp.kkAutoNow()===false,'1: KICKS AIM: no automatic kick');
  E.w.close()}
 /* 6. the coach's note: one point (quick throws worked against two-deep, zone held you: no 'deep shots beat zone' beside 'keep using them') */
 {const E=make(),{pp}=E;await new Promise(r=>setTimeout(r,0));const snap=(t,f,y)=>({s:'o',t,f,y,sits:['1'],sc:['Z',1,0,0],los:30,k:''});
  const W=[];for(let i=0;i<10;i++)W.push(snap('SHORT','TWO',14));for(let i=0;i<10;i++)W.push(snap('RUN','ZONE',1));for(let i=0;i<10;i++)W.push(snap('LONG','MAN',8));
  const r=pp.coachNote({cnL:W},true),t=r?r.f.map(x=>x.text).join(' '):'';ok(/Keep using them/.test(t)&&!/beat zone|beats zone/i.test(t),'6: coach\'s note doesn\'t contradict itself ('+t+')');E.w.close()}
 /* 2. playoff finish with a 3rd-place game */
 {const E=make(),{w,pp}=E;await new Promise(r=>setTimeout(r,0));
  const L={me:2,champ:0,poRes:[{r:0,games:[[0,3,21,10],[1,2,24,14]]},{r:1,games:[[0,1,28,20],[2,3,17,25]]}],fmt:'STD'};
  const f=pp.ssPoFinish(L);
  ok(f&&f.txt==='lost in the semifinal 14-24; lost the 3rd-place game'&&f.score==='17-25','2: semifinal loss + 3rd-place game ('+(f&&f.txt)+' '+(f&&f.score)+')');
  ok(/Playoffs: lost in the semifinal 14-24; lost the 3rd-place game 17-25/.test(pp.lgPoLine(L,{rnd:['SEMIFINAL','PIGSKIN BOWL']})),'2: the season-end line says it');
  E.w.close()}
 /* 3. a Standard league: stakes in the last two weeks, the result line, the recap kept, SEASON N card, a fresh week 1 */
 {const E=make({pre:casual}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));const old=w.Math.random;w.Math.random=()=>918273/4294967296;const d=pp.stdDraft('STAKES');pp.stdNew(d,3);w.Math.random=old;const S=pp.S();
  const nW=S.std.sch.length;let g=0;while(S.week<nW-2&&g++<40)pp.lgSimMine();
  const st=pp.ssStake();ok(/in\.|playoff|help|race/.test(st),'3: two weeks left: a stakes line ('+st+')');
  pp.renderHub();const hub=w.document.getElementById('hub');ok(!!hub.querySelector('.hbstk'),'3: the GAME tab shows it');
  ok(/^Place: /.test(pp.ssStand()),'3: the result line says the place ('+pp.ssStand()+')');
  g=0;while(!S.over&&g++<40){pp.lgSimMine();if(S.phase==='playoff'&&!S.over){const t=pp.ssStake();if(t)ok(/win|3rd place|title/i.test(t),'3: playoff line: '+t)}}
  ok(!!pp.ssStand(),'3: season over: '+pp.ssStand());
  pp.showSeasonEnd();const r1=(w.document.querySelector('#rcps .rcph')||{}).textContent;pp.showSeasonEnd();const r2=(w.document.querySelector('#rcps .rcph')||{}).textContent;
  ok(r1&&r1===r2&&S.rcs&&S.rcs.s===S.season,'2: the season recap is written once and kept ('+r1+')');
  const w1=pp.ssWeek1Opp(),s0=S.season;pp.newSeason();
  ok(S.season===s0+1&&S.ssc&&S.ssc.s===S.season,'3: NEXT SEASON keeps a SEASON '+S.season+' card ('+JSON.stringify(S.ssc)+')');
  ok(pp.ssWeek1Opp()!==w1,'3: week 1 is not last season\'s week-1 opponent');
  pp.renderHub();const sc=w.document.querySelector('#hub .ssc');ok(!!sc&&/SEASON \d+/.test(sc.textContent)&&/Last season:/.test(sc.textContent)&&/First game:/.test(sc.textContent)&&/Level:/.test(sc.textContent),'3: the card on the GAME tab');
  sc.querySelector('[data-ssc]').click();pp.renderHub();ok(!w.document.querySelector('#hub .ssc'),'3: GOT IT closes it for good');
  E.w.close()}
 /* 3. playoffs: the lines for a team that gets in */
 {let seen=[];for(let me=0;me<8&&!seen.length;me++){const E=make({pre:casual}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));const old=w.Math.random;w.Math.random=()=>918273/4294967296;const d=pp.stdDraft('PO');pp.stdNew(d,me);w.Math.random=old;const S=pp.S();
   let g=0;while(!S.over&&g++<40){pp.lgSimMine();if(S.phase==='playoff'&&!S.over)seen.push(pp.ssStake()+' / '+pp.ssStand())}
   if(seen.length){ok(seen.every(t=>/win|3rd place|title/i.test(t)),'3: playoff lines: '+seen.join(' || '));ok(!!pp.ssStand(),'3: after the playoffs: '+pp.ssStand());
    pp.showSeasonEnd();const tx=w.document.getElementById('season').textContent;ok(/Playoffs: (won the title|lost in the|won the|tied)/.test(tx),'2: season end: '+(tx.match(/Playoffs:[^.]*?\d+-\d+/)||[''])[0])}
   E.w.close()}
  ok(seen.length>0,'3: some team reached the playoffs')}
 console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v473: '+e.stack);process.exit(1)});
